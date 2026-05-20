import React, { useState, useEffect } from 'react';
import { FileText, Plus, ChevronRight, ChevronDown } from 'lucide-react';

const DocumentOutline = ({ content, onHeadingClick, className = "" }) => {
  const [headings, setHeadings] = useState([]);
  const [expandedSections, setExpandedSections] = useState(new Set());

  useEffect(() => {
    if (content) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(content, 'text/html');
      const headingElements = doc.querySelectorAll('h1, h2, h3, h4, h5, h6');
      
      const extractedHeadings = Array.from(headingElements).map((heading, index) => {
        const level = parseInt(heading.tagName.charAt(1));
        const text = heading.textContent.trim();
        const id = `heading-${index}`;
        
        return {
          id,
          level,
          text,
          element: heading
        };
      });
      
      setHeadings(extractedHeadings);
    }
  }, [content]);

  const toggleSection = (headingId) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(headingId)) {
        newSet.delete(headingId);
      } else {
        newSet.add(headingId);
      }
      return newSet;
    });
  };

  const handleHeadingClick = (heading) => {
    if (onHeadingClick) {
      onHeadingClick(heading);
    }
  };

  const getIndentClass = (level) => {
    switch (level) {
      case 1: return 'ml-0';
      case 2: return 'ml-4';
      case 3: return 'ml-8';
      case 4: return 'ml-12';
      case 5: return 'ml-16';
      case 6: return 'ml-20';
      default: return 'ml-0';
    }
  };

  const getHeadingIcon = (level) => {
    switch (level) {
      case 1: return 'text-lg font-bold text-gray-900';
      case 2: return 'text-base font-semibold text-gray-800';
      case 3: return 'text-sm font-medium text-gray-700';
      default: return 'text-sm text-gray-600';
    }
  };

  if (headings.length === 0) {
    return (
      <div className={`document-outline ${className}`}>
        <div className="p-4 text-center text-gray-500">
          <FileText className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p className="text-sm">No headings found</p>
          <p className="text-xs">Add headings to see them here</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`document-outline ${className}`}>
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Document outline</h3>
          <button className="p-1 hover:bg-gray-100 rounded">
            <Plus className="h-4 w-4 text-gray-500" />
          </button>
        </div>
      </div>
      
      <div className="p-2">
        <div className="space-y-1">
          {headings.map((heading, index) => {
            const hasChildren = index < headings.length - 1 && 
              headings[index + 1].level > heading.level;
            const isExpanded = expandedSections.has(heading.id);
            
            return (
              <div key={heading.id} className={`${getIndentClass(heading.level)}`}>
                <div className="flex items-center group">
                  {hasChildren && (
                    <button
                      onClick={() => toggleSection(heading.id)}
                      className="p-1 hover:bg-gray-100 rounded mr-1"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-3 w-3 text-gray-500" />
                      ) : (
                        <ChevronRight className="h-3 w-3 text-gray-500" />
                      )}
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleHeadingClick(heading)}
                    className={`flex-1 text-left px-2 py-1 rounded hover:bg-gray-100 truncate ${getHeadingIcon(heading.level)}`}
                    title={heading.text}
                  >
                    {heading.text}
                  </button>
                </div>
                
                {/* Show children if expanded */}
                {hasChildren && isExpanded && (
                  <div className="ml-4 mt-1">
                    {(() => {
                      const children = [];
                      for (let i = index + 1; i < headings.length; i++) {
                        const childHeading = headings[i];
                        if (childHeading.level <= heading.level) break;
                        children.push(
                          <div key={childHeading.id} className={`${getIndentClass(childHeading.level - heading.level)}`}>
                            <button
                              onClick={() => handleHeadingClick(childHeading)}
                              className={`w-full text-left px-2 py-1 rounded hover:bg-gray-100 truncate ${getHeadingIcon(childHeading.level)}`}
                              title={childHeading.text}
                            >
                              {childHeading.text}
                            </button>
                          </div>
                        );
                      }
                      return children;
                    })()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default DocumentOutline;