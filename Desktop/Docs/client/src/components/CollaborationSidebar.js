import React, { useState } from 'react';
import { Users, User, MessageCircle, Clock, Crown, Shield, Edit, Eye } from 'lucide-react';

const CollaborationSidebar = ({ 
  activeUsers, 
  typingUsers, 
  cursorPositions, 
  collaborators, 
  onUserClick,
  className = "" 
}) => {
  const [activeTab, setActiveTab] = useState('active');

  const getPermissionIcon = (permission) => {
    switch (permission) {
      case 'owner':
        return <Crown className="h-3 w-3 text-yellow-600" />;
      case 'editor':
        return <Edit className="h-3 w-3 text-blue-600" />;
      case 'viewer':
        return <Eye className="h-3 w-3 text-gray-600" />;
      default:
        return <Shield className="h-3 w-3 text-gray-600" />;
    }
  };

  const getPermissionColor = (permission) => {
    switch (permission) {
      case 'owner':
        return 'text-yellow-700 bg-yellow-50';
      case 'editor':
        return 'text-blue-700 bg-blue-50';
      case 'viewer':
        return 'text-gray-700 bg-gray-50';
      default:
        return 'text-gray-700 bg-gray-50';
    }
  };

  return (
    <div className={`collaboration-sidebar ${className}`}>
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('active')}
          className={`flex-1 px-4 py-2 text-sm font-medium ${
            activeTab === 'active'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Users className="h-4 w-4 inline mr-2" />
          Active ({activeUsers.length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`flex-1 px-4 py-2 text-sm font-medium ${
            activeTab === 'all'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <User className="h-4 w-4 inline mr-2" />
          All Users
        </button>
      </div>

      {/* Active Users Tab */}
      {activeTab === 'active' && (
        <div className="p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Currently Online</h3>
          
          {activeUsers.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <Users className="h-8 w-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No active users</p>
              <p className="text-xs">You're working alone</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeUsers.map((activeUser) => {
                const isTyping = typingUsers.has(activeUser.user._id);
                const hasCursor = cursorPositions[activeUser.user._id];
                
                return (
                  <div 
                    key={activeUser.user._id} 
                    className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => onUserClick && onUserClick(activeUser.user)}
                  >
                    <div className="relative">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-semibold">
                          {activeUser.user.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      {/* Online indicator */}
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {activeUser.user.username}
                        </p>
                        {activeUser.user._id === 'owner' && (
                          <Crown className="h-3 w-3 text-yellow-600" />
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2 mt-1">
                        {isTyping ? (
                          <div className="flex items-center space-x-1">
                            <MessageCircle className="h-3 w-3 text-blue-500" />
                            <span className="text-xs text-blue-600 font-medium">typing...</span>
                          </div>
                        ) : hasCursor ? (
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3 text-gray-500" />
                            <span className="text-xs text-gray-600">editing</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-xs text-gray-600">online</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* All Users Tab */}
      {activeTab === 'all' && (
        <div className="p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">All Collaborators</h3>
          
          {collaborators && collaborators.length > 0 ? (
            <div className="space-y-3">
              {collaborators.map((collaborator) => {
                const isOnline = activeUsers.some(au => au.user._id === collaborator.user._id);
                
                return (
                  <div 
                    key={collaborator.user._id} 
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-semibold">
                            {collaborator.user.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        {isOnline && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {collaborator.user.username}
                        </p>
                        <p className="text-xs text-gray-500">
                          {collaborator.user.email}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPermissionColor(collaborator.permission)}`}>
                        {collaborator.permission}
                      </span>
                      {getPermissionIcon(collaborator.permission)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              <User className="h-8 w-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No collaborators</p>
              <p className="text-xs">Share this document to add users</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CollaborationSidebar; 