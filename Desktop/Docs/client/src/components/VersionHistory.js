import React, { useState } from 'react';
import { History, Clock, User, RotateCcw, Eye, Download, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const VersionHistory = ({ 
  versions, 
  onRollback, 
  onViewVersion, 
  onDeleteVersion,
  currentVersion,
  className = "" 
}) => {
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  const handleRollback = (version) => {
    if (onRollback) {
      onRollback(version);
    }
  };

  const handleViewVersion = (version) => {
    setSelectedVersion(version);
    if (onViewVersion) {
      onViewVersion(version);
    }
  };

  const handleDeleteVersion = (version) => {
    if (onDeleteVersion) {
      onDeleteVersion(version);
      setShowDeleteConfirm(null);
    }
  };

  const getVersionType = (version) => {
    if (version.changeDescription) {
      if (version.changeDescription.toLowerCase().includes('created')) return 'created';
      if (version.changeDescription.toLowerCase().includes('edited')) return 'edited';
      if (version.changeDescription.toLowerCase().includes('deleted')) return 'deleted';
    }
    return 'edited';
  };

  const getVersionIcon = (type) => {
    switch (type) {
      case 'created':
        return <div className="w-3 h-3 bg-green-500 rounded-full"></div>;
      case 'edited':
        return <div className="w-3 h-3 bg-blue-500 rounded-full"></div>;
      case 'deleted':
        return <div className="w-3 h-3 bg-red-500 rounded-full"></div>;
      default:
        return <div className="w-3 h-3 bg-gray-500 rounded-full"></div>;
    }
  };

  const getVersionColor = (type) => {
    switch (type) {
      case 'created':
        return 'border-green-200 bg-green-50';
      case 'edited':
        return 'border-blue-200 bg-blue-50';
      case 'deleted':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  if (!versions || versions.length === 0) {
    return (
      <div className={`version-history ${className}`}>
        <div className="p-4 text-center text-gray-500">
          <History className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p className="text-sm">No version history</p>
          <p className="text-xs">Changes will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`version-history ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Version history</h3>
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Current: v{currentVersion}</span>
          </div>
        </div>
      </div>

      {/* Version List */}
      <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
        {versions.map((version, index) => {
          const versionType = getVersionType(version);
          const isCurrent = version.version === currentVersion;
          
          return (
            <div 
              key={version.version} 
              className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                isCurrent 
                  ? 'border-blue-300 bg-blue-50' 
                  : getVersionColor(versionType)
              } ${selectedVersion?.version === version.version ? 'ring-2 ring-blue-500' : ''}`}
              onClick={() => setSelectedVersion(version)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  {getVersionIcon(versionType)}
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-900">
                        Version {version.version}
                      </span>
                      {isCurrent && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          Current
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 mt-1 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      <span>{formatDistanceToNow(new Date(version.createdAt), { addSuffix: true })}</span>
                      
                      {version.createdBy && (
                        <>
                          <span>•</span>
                          <User className="h-3 w-3" />
                          <span>{version.createdBy.username}</span>
                        </>
                      )}
                    </div>
                    
                    {version.changeDescription && (
                      <p className="text-xs text-gray-600 mt-2">
                        {version.changeDescription}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewVersion(version);
                    }}
                    className="p-1 hover:bg-gray-200 rounded text-gray-600 hover:text-gray-800"
                    title="View version"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  
                  {!isCurrent && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRollback(version);
                        }}
                        className="p-1 hover:bg-gray-200 rounded text-gray-600 hover:text-gray-800"
                        title="Restore this version"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDeleteConfirm(version.version);
                        }}
                        className="p-1 hover:bg-red-100 rounded text-gray-600 hover:text-red-600"
                        title="Delete version"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Version</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete version {showDeleteConfirm}? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteVersion(versions.find(v => v.version === showDeleteConfirm))}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VersionHistory; 