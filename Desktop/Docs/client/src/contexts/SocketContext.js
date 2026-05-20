import React, { createContext, useContext, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const socketRef = useRef(null);
  const documentSocketRef = useRef(null);

  // Initialize main socket connection
  useEffect(() => {
    if (isAuthenticated && token) {
      socketRef.current = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        auth: { token },
        transports: ['websocket', 'polling']
      });

      socketRef.current.on('connect', () => {
        console.log('Connected to server');
      });

      socketRef.current.on('disconnect', () => {
        console.log('Disconnected from server');
      });

      socketRef.current.on('error', (error) => {
        console.error('Socket error:', error);
        toast.error(error.message || 'Connection error');
      });

      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
        }
      };
    }
  }, [isAuthenticated, token]);

  // Join document room
  const joinDocument = (documentId, callbacks = {}) => {
    if (!socketRef.current) {
      toast.error('Not connected to server');
      return;
    }

    // Store callbacks
    documentSocketRef.current = {
      documentId,
      callbacks
    };

    socketRef.current.emit('join-document', { documentId });

    // Set up document-specific event listeners
    socketRef.current.on('document-joined', (data) => {
      callbacks.onDocumentJoined?.(data);
    });

    socketRef.current.on('user-joined', (data) => {
      callbacks.onUserJoined?.(data);
      toast.success(`${data.user.username} joined the document`);
    });

    socketRef.current.on('user-left', (data) => {
      callbacks.onUserLeft?.(data);
      toast(`${data.user.username} left the document`);
    });

    socketRef.current.on('document-updated', (data) => {
      callbacks.onDocumentUpdated?.(data);
    });

    socketRef.current.on('cursor-updated', (data) => {
      callbacks.onCursorUpdated?.(data);
    });

    socketRef.current.on('user-typing', (data) => {
      callbacks.onUserTyping?.(data);
    });

    socketRef.current.on('change-applied', (data) => {
      callbacks.onChangeApplied?.(data);
    });
  };

  // Leave document room
  const leaveDocument = () => {
    if (socketRef.current && documentSocketRef.current) {
      socketRef.current.emit('leave-document', {
        documentId: documentSocketRef.current.documentId
      });

      // Remove document-specific event listeners
      socketRef.current.off('document-joined');
      socketRef.current.off('user-joined');
      socketRef.current.off('user-left');
      socketRef.current.off('document-updated');
      socketRef.current.off('cursor-updated');
      socketRef.current.off('user-typing');
      socketRef.current.off('change-applied');

      documentSocketRef.current = null;
    }
  };

  // Send document change
  const sendDocumentChange = (operation, version) => {
    if (!socketRef.current || !documentSocketRef.current) {
      return;
    }

    socketRef.current.emit('document-change', {
      documentId: documentSocketRef.current.documentId,
      operation,
      version
    });
  };

  // Send cursor update
  const sendCursorUpdate = (cursor) => {
    if (!socketRef.current || !documentSocketRef.current) {
      return;
    }

    socketRef.current.emit('cursor-update', {
      documentId: documentSocketRef.current.documentId,
      cursor
    });
  };

  // Send typing indicators
  const sendTypingStart = () => {
    if (!socketRef.current || !documentSocketRef.current) {
      return;
    }

    socketRef.current.emit('typing-start', {
      documentId: documentSocketRef.current.documentId
    });
  };

  const sendTypingStop = () => {
    if (!socketRef.current || !documentSocketRef.current) {
      return;
    }

    socketRef.current.emit('typing-stop', {
      documentId: documentSocketRef.current.documentId
    });
  };

  // Get socket connection status
  const isConnected = () => {
    return socketRef.current?.connected || false;
  };

  const value = {
    socket: socketRef.current,
    joinDocument,
    leaveDocument,
    sendDocumentChange,
    sendCursorUpdate,
    sendTypingStart,
    sendTypingStop,
    isConnected
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}; 