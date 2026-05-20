const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['read', 'write', 'admin'],
      default: 'read'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  version: {
    type: Number,
    default: 1
  },
  versions: [{
    content: String,
    version: Number,
    createdAt: {
      type: Date,
      default: Date.now
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    changeDescription: String
  }],
  lastModified: {
    type: Date,
    default: Date.now
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  activeUsers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cursor: {
      position: Number,
      selectionStart: Number,
      selectionEnd: Number
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  settings: {
    allowComments: {
      type: Boolean,
      default: true
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    autoSave: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

// Index for better query performance
documentSchema.index({ owner: 1, createdAt: -1 });
documentSchema.index({ 'collaborators.user': 1 });
documentSchema.index({ title: 'text', content: 'text' });

// Pre-save middleware to handle versioning
documentSchema.pre('save', function(next) {
  if (this.isModified('content')) {
    this.lastModified = new Date();
    this.version += 1;
    
    // Add to versions array
    this.versions.push({
      content: this.content,
      version: this.version,
      createdAt: new Date(),
      createdBy: this.lastModifiedBy,
      changeDescription: 'Auto-saved version'
    });
    
    // Keep only last 50 versions
    if (this.versions.length > 50) {
      this.versions = this.versions.slice(-50);
    }
  }
  next();
});

// Method to add collaborator
documentSchema.methods.addCollaborator = function(userId, permission = 'read') {
  const existingIndex = this.collaborators.findIndex(
    collab => collab.user.toString() === userId.toString()
  );
  
  if (existingIndex >= 0) {
    this.collaborators[existingIndex].permission = permission;
  } else {
    this.collaborators.push({
      user: userId,
      permission,
      joinedAt: new Date()
    });
  }
  
  return this.save();
};

// Method to remove collaborator
documentSchema.methods.removeCollaborator = function(userId) {
  this.collaborators = this.collaborators.filter(
    collab => collab.user.toString() !== userId.toString()
  );
  return this.save();
};

// Method to check user permission
documentSchema.methods.hasPermission = function(userId, requiredPermission = 'read') {
  if (this.owner.toString() === userId.toString()) {
    return true;
  }
  
  const collaborator = this.collaborators.find(
    collab => collab.user.toString() === userId.toString()
  );
  
  if (!collaborator) {
    return false;
  }
  
  const permissions = ['read', 'write', 'admin'];
  const userPermissionIndex = permissions.indexOf(collaborator.permission);
  const requiredPermissionIndex = permissions.indexOf(requiredPermission);
  
  return userPermissionIndex >= requiredPermissionIndex;
};

// Method to rollback to a specific version
documentSchema.methods.rollbackToVersion = function(versionNumber, userId) {
  const targetVersion = this.versions.find(v => v.version === versionNumber);
  if (!targetVersion) {
    throw new Error('Version not found');
  }
  
  this.content = targetVersion.content;
  this.version += 1;
  this.lastModifiedBy = userId;
  this.lastModified = new Date();
  
  this.versions.push({
    content: this.content,
    version: this.version,
    createdAt: new Date(),
    createdBy: userId,
    changeDescription: `Rolled back to version ${versionNumber}`
  });
  
  return this.save();
};

module.exports = mongoose.model('Document', documentSchema); 