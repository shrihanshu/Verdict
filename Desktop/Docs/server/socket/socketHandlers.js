const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Document = require('../models/Document');
const DiffMatchPatch = require('diff-match-patch');

// Store active connections and their document sessions
const activeConnections = new Map();
const documentSessions = new Map();

// Initialize diff-match-patch
const dmp = new DiffMatchPatch();

// Operational Transform for conflict resolution
class OperationalTransform {
  constructor() {
    this.operations = [];
    this.version = 0;
  }

  // Apply operation to text
  applyOperation(text, operation) {
    const { type, position, length, text: insertText } = operation;
    
    switch (type) {
      case 'insert':
        return text.slice(0, position) + insertText + text.slice(position);
      case 'delete':
        return text.slice(0, position) + text.slice(position + length);
      case 'replace':
        return text.slice(0, position) + insertText + text.slice(position + length);
      default:
        return text;
    }
  }

  // Transform operation based on concurrent operations
  transform(operation, concurrentOperations) {
    let transformedOp = { ...operation };
    
    for (const concurrentOp of concurrentOperations) {
      if (concurrentOp.version >= operation.version) continue;
      
      // Apply transformation based on operation types
      if (operation.type === 'insert' && concurrentOp.type === 'insert') {
        if (concurrentOp.position <= operation.position) {
          transformedOp.position += concurrentOp.text.length;
        }
      } else if (operation.type === 'delete' && concurrentOp.type === 'insert') {
        if (concurrentOp.position <= operation.position) {
          transformedOp.position += concurrentOp.text.length;
        } else if (concurrentOp.position < operation.position + operation.length) {
          transformedOp.length += concurrentOp.text.length;
        }
      }
      // Add more transformation rules as needed
    }
    
    return transformedOp;
  }
}

// Authenticate socket connection
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return next(new Error('Authentication error: User not found'));
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Authentication error: Invalid token'));
  }
};

// Setup Socket.IO handlers
const setupSocketHandlers = (io) => {
  // Use authentication middleware
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`User ${socket.user.username} connected: ${socket.id}`);
    
    // Store connection
    activeConnections.set(socket.id, {
      user: socket.user,
      socket,
      activeDocuments: new Set()
    });

    // Update user online status
    User.findByIdAndUpdate(socket.user._id, {
      isOnline: true,
      lastSeen: new Date()
    }).catch(console.error);

    // Join document room
    socket.on('join-document', async (data) => {
      try {
        const { documentId } = data;
        
        // Verify user has access to document
        const document = await Document.findById(documentId);
        if (!document || !document.hasPermission(socket.user._id, 'read')) {
          socket.emit('error', { message: 'Access denied to document' });
          return;
        }

        // Join room
        socket.join(`document-${documentId}`);
        
        // Add to active connections
        const connection = activeConnections.get(socket.id);
        connection.activeDocuments.add(documentId);
        
        // Initialize or get document session
        if (!documentSessions.has(documentId)) {
          documentSessions.set(documentId, {
            ot: new OperationalTransform(),
            activeUsers: new Map(),
            pendingOperations: []
          });
        }
        
        const session = documentSessions.get(documentId);
        
        // Add user to active users
        session.activeUsers.set(socket.user._id.toString(), {
          user: socket.user,
          cursor: { position: 0, selectionStart: 0, selectionEnd: 0 },
          joinedAt: new Date()
        });

        // Update document with active user
        await Document.findByIdAndUpdate(documentId, {
          $addToSet: {
            activeUsers: {
              user: socket.user._id,
              cursor: { position: 0, selectionStart: 0, selectionEnd: 0 },
              joinedAt: new Date()
            }
          }
        });

        // Notify others in the room
        socket.to(`document-${documentId}`).emit('user-joined', {
          user: socket.user,
          cursor: { position: 0, selectionStart: 0, selectionEnd: 0 }
        });

        // Send current document state and active users
        socket.emit('document-joined', {
          document,
          activeUsers: Array.from(session.activeUsers.values()),
          version: session.ot.version
        });

        console.log(`User ${socket.user.username} joined document ${documentId}`);
      } catch (error) {
        console.error('Join document error:', error);
        socket.emit('error', { message: 'Failed to join document' });
      }
    });

    // Handle document changes
    socket.on('document-change', async (data) => {
      try {
        const { documentId, operation, version } = data;
        
        const session = documentSessions.get(documentId);
        if (!session) {
          socket.emit('error', { message: 'Document session not found' });
          return;
        }

        // Check if user has write permission
        const document = await Document.findById(documentId);
        if (!document || !document.hasPermission(socket.user._id, 'write')) {
          socket.emit('error', { message: 'Write permission denied' });
          return;
        }

        // Apply Operational Transform
        const transformedOperation = session.ot.transform(operation, session.pendingOperations);
        transformedOperation.version = session.ot.version + 1;
        session.ot.version = transformedOperation.version;

        // Apply operation to current content
        const newContent = session.ot.applyOperation(document.content, transformedOperation);
        
        // Update document in database
        await Document.findByIdAndUpdate(documentId, {
          content: newContent,
          version: transformedOperation.version,
          lastModified: new Date(),
          lastModifiedBy: socket.user._id
        });

        // Broadcast change to other users in the room
        socket.to(`document-${documentId}`).emit('document-updated', {
          operation: transformedOperation,
          version: transformedOperation.version,
          content: newContent,
          user: socket.user
        });

        // Send acknowledgment to sender
        socket.emit('change-applied', {
          operation: transformedOperation,
          version: transformedOperation.version
        });

        // Add to pending operations for a short time
        session.pendingOperations.push(transformedOperation);
        setTimeout(() => {
          const index = session.pendingOperations.indexOf(transformedOperation);
          if (index > -1) {
            session.pendingOperations.splice(index, 1);
          }
        }, 5000); // Remove after 5 seconds

      } catch (error) {
        console.error('Document change error:', error);
        socket.emit('error', { message: 'Failed to apply change' });
      }
    });

    // Handle cursor position updates
    socket.on('cursor-update', async (data) => {
      try {
        const { documentId, cursor } = data;
        
        const session = documentSessions.get(documentId);
        if (!session) return;

        // Update cursor in session
        const activeUser = session.activeUsers.get(socket.user._id.toString());
        if (activeUser) {
          activeUser.cursor = cursor;
        }

        // Update cursor in database
        await Document.findByIdAndUpdate(documentId, {
          $set: {
            'activeUsers.$[elem].cursor': cursor
          }
        }, {
          arrayFilters: [{ 'elem.user': socket.user._id }]
        });

        // Broadcast cursor update to other users
        socket.to(`document-${documentId}`).emit('cursor-updated', {
          user: socket.user,
          cursor
        });
      } catch (error) {
        console.error('Cursor update error:', error);
      }
    });

    // Handle user typing indicator
    socket.on('typing-start', (data) => {
      const { documentId } = data;
      socket.to(`document-${documentId}`).emit('user-typing', {
        user: socket.user,
        isTyping: true
      });
    });

    socket.on('typing-stop', (data) => {
      const { documentId } = data;
      socket.to(`document-${documentId}`).emit('user-typing', {
        user: socket.user,
        isTyping: false
      });
    });

    // Handle document leave
    socket.on('leave-document', async (data) => {
      try {
        const { documentId } = data;
        
        // Leave room
        socket.leave(`document-${documentId}`);
        
        // Remove from active connections
        const connection = activeConnections.get(socket.id);
        if (connection) {
          connection.activeDocuments.delete(documentId);
        }
        
        // Remove from document session
        const session = documentSessions.get(documentId);
        if (session) {
          session.activeUsers.delete(socket.user._id.toString());
          
          // Clean up session if no active users
          if (session.activeUsers.size === 0) {
            documentSessions.delete(documentId);
          }
        }

        // Remove from document active users
        await Document.findByIdAndUpdate(documentId, {
          $pull: { activeUsers: { user: socket.user._id } }
        });

        // Notify others
        socket.to(`document-${documentId}`).emit('user-left', {
          user: socket.user
        });

        console.log(`User ${socket.user.username} left document ${documentId}`);
      } catch (error) {
        console.error('Leave document error:', error);
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User ${socket.user.username} disconnected: ${socket.id}`);
      
      const connection = activeConnections.get(socket.id);
      if (connection) {
        // Leave all document rooms
        for (const documentId of connection.activeDocuments) {
          const session = documentSessions.get(documentId);
          if (session) {
            session.activeUsers.delete(socket.user._id.toString());
            
            if (session.activeUsers.size === 0) {
              documentSessions.delete(documentId);
            }
          }

          // Remove from document active users
          await Document.findByIdAndUpdate(documentId, {
            $pull: { activeUsers: { user: socket.user._id } }
          });

          // Notify others
          socket.to(`document-${documentId}`).emit('user-left', {
            user: socket.user
          });
        }
        
        activeConnections.delete(socket.id);
      }

      // Update user online status
      User.findByIdAndUpdate(socket.user._id, {
        isOnline: false,
        lastSeen: new Date()
      }).catch(console.error);
    });
  });
};

module.exports = { setupSocketHandlers }; 