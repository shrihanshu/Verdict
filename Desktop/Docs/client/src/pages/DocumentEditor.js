import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import { documentsAPI } from '../utils/api';
import { 
  Eye, 
  EyeOff, 
  Users, 
  History,
  ArrowLeft,
  MoreHorizontal,
  Save,
  ZoomIn,
  ZoomOut,
  Search,
  FileText,
  Calendar,
  Clock
} from 'lucide-react';

import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import RichTextEditor from '../components/RichTextEditor';
import DocumentOutline from '../components/DocumentOutline';
import CollaborationSidebar from '../components/CollaborationSidebar';
import VersionHistory from '../components/VersionHistory';

const DocumentEditor = () => {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { joinDocument, leaveDocument, sendTypingStart, sendTypingStop } = useSocket();
  const queryClient = useQueryClient();
  
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [showCollaborators, setShowCollaborators] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [showOutline, setShowOutline] = useState(true);
  const [activeUsers, setActiveUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [cursorPositions, setCursorPositions] = useState({});
  const [lastSaved, setLastSaved] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  // Removed autosave feature
  const [isInitialized, setIsInitialized] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  
  const lastContent = useRef('');

  // Fetch document
  const { data: documentData, isLoading, error } = useQuery(
    ['document', documentId],
    () => documentsAPI.getDocument(documentId),
    {
      onSuccess: (data) => {
        setContent(data.document.content);
        setTitle(data.document.title);
        lastContent.current = data.document.content;
        setLastSaved(new Date());
        setHasUnsavedChanges(false);
  // setIsAutoSaving removed
        setIsInitialized(true); // Mark document as initialized
      }
    }
  );

  // Update document mutation
  const updateDocumentMutation = useMutation(
    (updates) => documentsAPI.updateDocument(documentId, updates),
    {
      onSuccess: () => {
        setLastSaved(new Date());
        setHasUnsavedChanges(false);
  // setIsAutoSaving removed
        queryClient.invalidateQueries(['document', documentId]);
        toast.success('Document saved successfully');
      },
      onError: (error) => {
  // setIsAutoSaving removed
        toast.error(error.error || 'Failed to save document');
      }
    }
  );

  // Get versions
  const { data: versionsData } = useQuery(
    ['document-versions', documentId],
    () => documentsAPI.getVersions(documentId),
    { enabled: showVersions }
  );

  // Rollback mutation
  const rollbackMutation = useMutation(
    (version) => documentsAPI.rollbackToVersion(documentId, version),
    {
      onSuccess: () => {
        toast.success('Document rolled back successfully');
        queryClient.invalidateQueries(['document', documentId]);
        setShowVersions(false);
      },
      onError: (error) => {
        toast.error(error.error || 'Failed to rollback document');
      }
    }
  );

  // Socket event handlers
  const handleDocumentJoined = useCallback((data) => {
    setActiveUsers(data.activeUsers || []);
  }, []);

  const handleUserJoined = useCallback((data) => {
    setActiveUsers(prev => [...prev, data.user]);
  }, []);

  const handleUserLeft = useCallback((data) => {
    setActiveUsers(prev => prev.filter(u => u.user._id !== data.user._id));
    setTypingUsers(prev => {
      const newSet = new Set(prev);
      newSet.delete(data.user._id);
      return newSet;
    });
    setCursorPositions(prev => {
      const newPositions = { ...prev };
      delete newPositions[data.user._id];
      return newPositions;
    });
  }, []);

  const handleDocumentUpdated = useCallback((data) => {
    if (data.user._id !== user._id) {
      setContent(data.content);
      lastContent.current = data.content;
      toast.success(`${data.user.username} updated the document`);
    }
  }, [user._id]);

  const handleCursorUpdated = useCallback((data) => {
    if (data.user._id !== user._id) {
      setCursorPositions(prev => ({
        ...prev,
        [data.user._id]: data.cursor
      }));
    }
  }, [user._id]);

  const handleUserTyping = useCallback((data) => {
    if (data.user._id !== user._id) {
      setTypingUsers(prev => {
        const newSet = new Set(prev);
        if (data.isTyping) {
          newSet.add(data.user._id);
        } else {
          newSet.delete(data.user._id);
        }
        return newSet;
      });
    }
  }, [user._id]);

  // Join document room
  useEffect(() => {
    if (documentData?.document) {
      joinDocument(documentId, {
        onDocumentJoined: handleDocumentJoined,
        onUserJoined: handleUserJoined,
        onUserLeft: handleUserLeft,
        onDocumentUpdated: handleDocumentUpdated,
        onCursorUpdated: handleCursorUpdated,
        onUserTyping: handleUserTyping
      });
    }

    return () => {
      leaveDocument();
    };
  }, [documentId, documentData, joinDocument, leaveDocument, handleDocumentJoined, handleUserJoined, handleUserLeft, handleDocumentUpdated, handleCursorUpdated, handleUserTyping]);

  // Autosave feature removed

  // Handle content change
  const handleContentChange = (newContent) => {
    // Only update if content actually changed
    if (newContent !== content) {
      setContent(newContent);
      setHasUnsavedChanges(true);
      
      // Send typing indicators
      sendTypingStart();
      setTimeout(() => sendTypingStop(), 1000);
    }
  };

  // Handle manual save
  const handleSave = useCallback(() => {
    updateDocumentMutation.mutate({ content, title });
  }, [content, title, updateDocumentMutation]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleSave]);

  // Handle title change
  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    setHasUnsavedChanges(true);
  };

  // Handle rollback
  const handleRollback = (version) => {
    if (window.confirm(`Are you sure you want to rollback to version ${version.version}?`)) {
      rollbackMutation.mutate(version.version);
    }
  };

  // Handle zoom
  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 10, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 10, 50));
  };

  // Handle search
  const handleSearch = () => {
    if (searchQuery.trim()) {
      // Implement search functionality
      toast.success(`Searching for: ${searchQuery}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading document...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Document</h2>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <button
            onClick={() => navigate('/app/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentDocument = documentData?.document;
  const versions = versionsData?.versions || [];

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Top Header Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/app/dashboard')}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            
            <div className="flex items-center space-x-3">
              <FileText className="h-6 w-6 text-blue-600" />
              <input
                type="text"
                value={title}
                onChange={handleTitleChange}
                className="text-xl font-semibold text-gray-900 bg-transparent border-none outline-none focus:ring-0 min-w-[200px]"
                placeholder="Untitled Document"
              />
              <button className="p-1 hover:bg-gray-100 rounded">
                <Calendar className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Status indicators */}
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              {/* Autosave status indicators removed */}
              {lastSaved && (
                <span className="flex items-center space-x-1">
                  <Clock className="h-4 w-4" />
                  <span>Last saved {formatDistanceToNow(lastSaved, { addSuffix: true })}</span>
                </span>
              )}
            </div>
            
            {/* Action buttons */}
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setShowSearch(!showSearch)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                title="Search (Ctrl+F)"
              >
                <Search className="h-5 w-5" />
              </button>
              
              <button
                onClick={handleZoomOut}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                title="Zoom out"
              >
                <ZoomOut className="h-5 w-5" />
              </button>
              
              <span className="text-sm text-gray-600 min-w-[60px] text-center">
                {zoom}%
              </span>
              
              <button
                onClick={handleZoomIn}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                title="Zoom in"
              >
                <ZoomIn className="h-5 w-5" />
              </button>
              
              <div className="w-px h-6 bg-gray-300 mx-2"></div>
              
              <button
                onClick={() => setShowOutline(!showOutline)}
                className={`p-2 rounded ${showOutline ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                title="Document outline"
              >
                <FileText className="h-5 w-5" />
              </button>
              
              <button
                onClick={() => setShowCollaborators(!showCollaborators)}
                className={`p-2 rounded relative ${showCollaborators ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                title="Collaborators"
              >
                <Users className="h-5 w-5" />
                {activeUsers.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {activeUsers.length}
                  </span>
                )}
              </button>
              
              <button
                onClick={() => setShowVersions(!showVersions)}
                className={`p-2 rounded ${showVersions ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                title="Version history"
              >
                <History className="h-5 w-5" />
              </button>
              
              <div className="w-px h-6 bg-gray-300 mx-2"></div>
              
              <button
                onClick={() => setIsPreview(!isPreview)}
                className={`p-2 rounded ${isPreview ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                title="Preview"
              >
                {isPreview ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
              
              <button
                onClick={handleSave}
                disabled={updateDocumentMutation.isLoading || !hasUnsavedChanges}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
                title="Save document (Ctrl+S)"
              >
                <Save className="h-4 w-4" />
                <span>
                  {updateDocumentMutation.isLoading ? 'Saving...' : 
                   hasUnsavedChanges ? 'Save' : 'Saved'}
                </span>
              </button>
              
              <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
        
        {/* Search Bar */}
        {showSearch && (
          <div className="mt-3 flex items-center space-x-2">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search in document..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Search
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Document Outline */}
        {showOutline && (
          <div className="w-64 bg-gray-50 border-r border-gray-200 overflow-y-auto">
            <DocumentOutline 
              content={content}
              onHeadingClick={(heading) => {
                // Scroll to heading in editor
                toast.success(`Navigating to: ${heading.text}`);
              }}
            />
          </div>
        )}

        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {isPreview ? (
            <div className="flex-1 p-8 overflow-y-auto bg-white">
              <div className="max-w-4xl mx-auto">
                <div className="prose prose-lg max-w-none">
                  <div dangerouslySetInnerHTML={{ __html: content }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-hidden" style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}>
              <RichTextEditor
                content={content}
                onChange={handleContentChange}
                className="h-full"
              />
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        {(showCollaborators || showVersions) && (
          <div className="w-80 bg-gray-50 border-l border-gray-200 overflow-y-auto">
            {showCollaborators && (
              <CollaborationSidebar
                activeUsers={activeUsers}
                typingUsers={typingUsers}
                cursorPositions={cursorPositions}
                collaborators={currentDocument?.collaborators}
                onUserClick={(user) => {
                  toast.success(`Clicked on ${user.username}`);
                }}
              />
            )}

            {showVersions && (
              <VersionHistory
                versions={versions}
                onRollback={handleRollback}
                onViewVersion={(version) => {
                  toast.success(`Viewing version ${version.version}`);
                }}
                onDeleteVersion={(version) => {
                  toast.success(`Version ${version.version} deleted`);
                }}
                currentVersion={currentDocument?.version || 1}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentEditor; 