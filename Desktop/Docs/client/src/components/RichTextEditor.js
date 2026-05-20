import React, { useRef, useEffect, useCallback } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Indent,
  Outdent,
  Link,
  Image,
  Code,
  Quote,
  Palette,
  Highlighter,
  Minus,
  Plus
} from 'lucide-react';

const RichTextEditor = ({ 
  content, 
  onChange, 
  onSelectionChange, 
  placeholder = "Start writing your document...",
  className = "",
  isAutoSaving = false
}) => {
  const editorRef = useRef(null);
  const lastUserContent = useRef(null);
  const isUpdatingFromProps = useRef(false);


  const execCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current.focus();
  };



  const insertHTML = (html) => {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createRange().createContextualFragment(html));
    }
  };

  const handleInput = useCallback(() => {
    if (onChange && editorRef.current) {
      const currentContent = editorRef.current.innerHTML;
      lastUserContent.current = currentContent;
      
      // Save cursor position before updating
      const selection = window.getSelection();
      let cursorPosition = null;
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        cursorPosition = {
          startContainer: range.startContainer,
          startOffset: range.startOffset,
          endContainer: range.endContainer,
          endOffset: range.endOffset
        };
      }
      
      onChange(currentContent);
      
      // Restore cursor position if we had one
      if (cursorPosition) {
        // Use requestAnimationFrame to ensure DOM is updated
        requestAnimationFrame(() => {
          if (editorRef.current) {
            try {
              const newSelection = window.getSelection();
              const newRange = document.createRange();
              newRange.setStart(cursorPosition.startContainer, cursorPosition.startOffset);
              newRange.setEnd(cursorPosition.endContainer, cursorPosition.endOffset);
              newSelection.removeAllRanges();
              newSelection.addRange(newRange);
            } catch (error) {
              // If cursor restoration fails, just continue
              console.log('Cursor restoration failed:', error);
            }
          }
        });
      }
    }
  }, [onChange]);

  const handleSelectionChange = () => {
    if (editorRef.current) {
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const start = getTextOffset(editorRef.current, range.startContainer, range.startOffset);
        const end = getTextOffset(editorRef.current, range.endContainer, range.endOffset);
        if (onSelectionChange) {
          onSelectionChange({ start, end });
        }
      }
    }
  };

  const getTextOffset = (element, node, offset) => {
    let textOffset = 0;
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );

    let currentNode;
    while ((currentNode = walker.nextNode())) {
      if (currentNode === node) {
        return textOffset + offset;
      }
      textOffset += currentNode.textContent.length;
    }
    return textOffset;
  };

  useEffect(() => {
    if (editorRef.current && content !== lastUserContent.current) {
      // Only update if the content is different from what the user last typed
      // This prevents cursor jumping during autosave when content hasn't changed
      if (!isAutoSaving) {
        isUpdatingFromProps.current = true;
        editorRef.current.innerHTML = content;
        isUpdatingFromProps.current = false;
      }
    }
  }, [content, isAutoSaving]);



  return (
    <div className={`rich-text-editor ${className}`}>
      {/* Formatting Toolbar */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 sticky top-0 z-10">
        <div className="flex items-center space-x-1 flex-wrap gap-2">
          {/* Text Style */}
          <div className="flex items-center space-x-1 border-r border-gray-300 pr-2">
            <select 
              className="text-sm border-0 bg-transparent focus:ring-0 focus:outline-none"
              onChange={(e) => {
                if (e.target.value === 'h1') execCommand('formatBlock', '<h1>');
                else if (e.target.value === 'h2') execCommand('formatBlock', '<h2>');
                else if (e.target.value === 'h3') execCommand('formatBlock', '<h3>');
                else execCommand('formatBlock', '<p>');
              }}
            >
              <option value="p">Normal text</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
            </select>
          </div>

          {/* Font Family */}
          <div className="flex items-center space-x-1 border-r border-gray-300 pr-2">
            <select 
              className="text-sm border-0 bg-transparent focus:ring-0 focus:outline-none"
              onChange={(e) => execCommand('fontName', e.target.value)}
            >
              <option value="Arial">Arial</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Courier New">Courier New</option>
              <option value="Georgia">Georgia</option>
              <option value="Verdana">Verdana</option>
              <option value="Helvetica">Helvetica</option>
            </select>
          </div>

          {/* Font Size */}
          <div className="flex items-center space-x-1 border-r border-gray-300 pr-2">
            <button
              onClick={() => execCommand('fontSize', '1')}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <Minus className="h-3 w-3" />
            </button>
            <select 
              className="text-sm border-0 bg-transparent focus:ring-0 focus:outline-none w-12"
              onChange={(e) => execCommand('fontSize', e.target.value)}
            >
              <option value="3">11</option>
              <option value="4">12</option>
              <option value="5">14</option>
              <option value="6">16</option>
              <option value="7">18</option>
              <option value="8">20</option>
              <option value="9">24</option>
              <option value="10">28</option>
            </select>
            <button
              onClick={() => execCommand('fontSize', '7')}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          {/* Text Formatting */}
          <div className="flex items-center space-x-1 border-r border-gray-300 pr-2">
            <button
              onClick={() => execCommand('bold')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Bold (Ctrl+B)"
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              onClick={() => execCommand('italic')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Italic (Ctrl+I)"
            >
              <Italic className="h-4 w-4" />
            </button>
            <button
              onClick={() => execCommand('underline')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Underline (Ctrl+U)"
            >
              <Underline className="h-4 w-4" />
            </button>
            <button
              onClick={() => execCommand('strikeThrough')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Strikethrough"
            >
              <Strikethrough className="h-4 w-4" />
            </button>
          </div>

          {/* Text Color */}
          <div className="flex items-center space-x-1 border-r border-gray-300 pr-2">
            <button
              onClick={() => {
                const color = prompt('Enter color (e.g., #ff0000, red, blue):', '#000000');
                if (color) execCommand('foreColor', color);
              }}
              className="p-2 hover:bg-gray-100 rounded"
              title="Text Color"
            >
              <Palette className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                const color = prompt('Enter highlight color (e.g., #ffff00, yellow):', '#ffff00');
                if (color) execCommand('backColor', color);
              }}
              className="p-2 hover:bg-gray-100 rounded"
              title="Highlight Color"
            >
              <Highlighter className="h-4 w-4" />
            </button>
          </div>

          {/* Alignment */}
          <div className="flex items-center space-x-1 border-r border-gray-300 pr-2">
            <button
              onClick={() => execCommand('justifyLeft')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Align Left"
            >
              <AlignLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => execCommand('justifyCenter')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Align Center"
            >
              <AlignCenter className="h-4 w-4" />
            </button>
            <button
              onClick={() => execCommand('justifyRight')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Align Right"
            >
              <AlignRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => execCommand('justifyFull')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Justify"
            >
              <AlignJustify className="h-4 w-4" />
            </button>
          </div>

          {/* Lists and Indentation */}
          <div className="flex items-center space-x-1 border-r border-gray-300 pr-2">
            <button
              onClick={() => execCommand('insertUnorderedList')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Bullet List"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => execCommand('insertOrderedList')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Numbered List"
            >
              <ListOrdered className="h-4 w-4" />
            </button>
            <button
              onClick={() => execCommand('indent')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Increase Indent"
            >
              <Indent className="h-4 w-4" />
            </button>
            <button
              onClick={() => execCommand('outdent')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Decrease Indent"
            >
              <Outdent className="h-4 w-4" />
            </button>
          </div>

          {/* Insert Options */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => {
                const url = prompt('Enter URL:', 'https://');
                if (url) {
                  const text = prompt('Enter link text:', url);
                  if (text) {
                    insertHTML(`<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`);
                  }
                }
              }}
              className="p-2 hover:bg-gray-100 rounded"
              title="Insert Link"
            >
              <Link className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                const url = prompt('Enter image URL:', 'https://');
                if (url) {
                  const alt = prompt('Enter alt text:', '');
                  insertHTML(`<img src="${url}" alt="${alt}" style="max-width: 100%; height: auto;" />`);
                }
              }}
              className="p-2 hover:bg-gray-100 rounded"
              title="Insert Image"
            >
              <Image className="h-4 w-4" />
            </button>
            <button
              onClick={() => insertHTML('<code>code</code>')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Insert Code"
            >
              <Code className="h-4 w-4" />
            </button>
            <button
              onClick={() => insertHTML('<blockquote>quote</blockquote>')}
              className="p-2 hover:bg-gray-100 rounded"
              title="Insert Quote"
            >
              <Quote className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div 
        ref={editorRef}
        contentEditable
        className="flex-1 p-6 font-sans text-sm leading-relaxed border-0 outline-none resize-none bg-white min-h-[500px] focus:ring-0"
        onInput={handleInput}
        onKeyUp={handleInput}
        onPaste={handleInput}
        onCut={handleInput}

        onMouseUp={handleSelectionChange}

        style={{
          fontFamily: 'Arial, sans-serif',
          fontSize: '14px',
          lineHeight: '1.6'
        }}
      />
    </div>
  );
};

export default RichTextEditor; 