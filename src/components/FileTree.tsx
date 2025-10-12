import { useState, useRef, useEffect } from 'react';
import { FileNode } from '../types';
import { File, Folder, ChevronRight, ChevronDown, Projector, ClipboardEdit } from 'lucide-react';

export interface NewNoteInputState {
  parentPath: string;
}

interface FileTreeProps {
  node: FileNode;
  onNodeClick: (node: FileNode) => void;
  activePath: string;
  newNoteInput: NewNoteInputState | null;
  onNewNoteSubmit: (name: string) => void;
  onNewNoteCancel: () => void;
  newFolderInput: NewNoteInputState | null;
  onNewFolderSubmit: (name: string) => void;
  onNewFolderCancel: () => void;
  onRenameSubmit: (oldPath: string, newName: string) => void;
  onDropItem: (sourcePath: string, destinationFolderPath: string) => void;
  newCanvasInput: NewNoteInputState | null;
  onNewCanvasSubmit: (name: string) => void;
  onNewCanvasCancel: () => void;
  newWhiteboardInput: NewNoteInputState | null;
  onNewWhiteboardSubmit: (name: string) => void;
  onNewWhiteboardCancel: () => void;
}

export function FileTree({ 
    node, onNodeClick, activePath, newNoteInput, onNewNoteSubmit, 
    onNewNoteCancel, newFolderInput, onNewFolderSubmit, onNewFolderCancel, 
    onRenameSubmit, onDropItem, newCanvasInput, onNewCanvasSubmit, onNewCanvasCancel, newWhiteboardInput, onNewWhiteboardSubmit, onNewWhiteboardCancel 
}: FileTreeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (
      (newNoteInput && newNoteInput.parentPath.startsWith(node.path)) ||
      (newFolderInput && newFolderInput.parentPath.startsWith(node.path)) ||
      (activePath && activePath.startsWith(node.path))
    ) {
      if (node.type === 'folder') {
        setIsOpen(true);
      }
    }
  }, [newNoteInput, newFolderInput, activePath, node.path]);

  useEffect(() => {
    if (isRenaming) {
      renameInputRef.current?.focus();
      const nameWithoutExt = node.type === 'file' ? node.name.substring(0, node.name.lastIndexOf('.')) : node.name;
      renameInputRef.current?.setSelectionRange(0, nameWithoutExt.length);
    }
  }, [isRenaming, node.name, node.type]);

  const handleRename = (newName: string) => {
    setIsRenaming(false); 
    if (newName.trim() && newName !== node.name) {
      onRenameSubmit(node.path, newName);
    }
  };
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNodeClick(node);
  };

  return (
    <div className="ml-4 text-sm">
      <div
        draggable="true"
        onDragStart={(e) => { e.stopPropagation(); e.dataTransfer.setData('text/plain', node.path); }}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); if (node.type === 'folder') { setIsDragOver(true); } }}
        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(false); }}
        onDrop={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(false); if (node.type === 'folder') { onDropItem(e.dataTransfer.getData('text/plain'), node.path); } }}
        onClick={handleClick}
        onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setIsRenaming(true); }}
        className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors duration-150 cursor-pointer
          ${activePath === node.path 
            ? 'bg-indigo-500/10 text-indigo-300' 
            : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'}
          ${isDragOver ? 'bg-blue-500/30 ring-1 ring-blue-400' : ''} 
        `}
      >
        {/* Icono de Carpeta con Chevron */}
        {node.type === 'folder' ? (
          <span className="flex items-center gap-2" onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}>
            {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            <Folder size={16} />
          </span>
        ) : (
          <span className="flex items-center gap-2 ml-1">
              {node.name.endsWith('.canvas') ? <Projector size={16} /> :
              node.name.endsWith('.whiteboard') ? <ClipboardEdit size={16} /> :
              <File size={16} />}
          </span>
        )}
        {isRenaming ? (
          <input
            ref={renameInputRef}
            type="text"
            defaultValue={node.name}
            className="bg-slate-900 text-white w-full outline-none px-1 rounded"
            onBlur={(e) => handleRename(e.currentTarget.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleRename(e.currentTarget.value); if (e.key === 'Escape') setIsRenaming(false); }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="truncate flex-1">{node.name}</span>
        )}
      </div>

      {isOpen && node.children && (
        <div>
          {node.children.map((childNode) => (
            <FileTree
              key={childNode.path}
              node={childNode}
              {...{ onNodeClick, activePath, newNoteInput, onNewNoteSubmit, onNewNoteCancel, newFolderInput, onNewFolderSubmit, onNewFolderCancel, onRenameSubmit, onDropItem, newCanvasInput, onNewCanvasSubmit, onNewCanvasCancel, newWhiteboardInput, onNewWhiteboardSubmit, onNewWhiteboardCancel }}
            />
          ))}
          {newCanvasInput && newCanvasInput.parentPath === node.path && (
            <div className="ml-8 p-1">
              <InputWithFocus
                placeholder="Nuevo lienzo..."
                onNewItemSubmit={onNewCanvasSubmit}
                onNewItemCancel={onNewCanvasCancel}
              />
            </div>
          )}
          {newNoteInput && newNoteInput.parentPath === node.path && (
            <div className="ml-8 p-1">
              <InputWithFocus
                placeholder="Nueva nota..."
                onNewItemSubmit={onNewNoteSubmit}
                onNewItemCancel={onNewNoteCancel}
              />
            </div>
          )}
          {newFolderInput && newFolderInput.parentPath === node.path && (
            <div className="ml-8 p-1">
              <InputWithFocus
                placeholder="Nueva carpeta..."
                onNewItemSubmit={onNewFolderSubmit}
                onNewItemCancel={onNewFolderCancel}
              />
            </div>
          )}
          {newWhiteboardInput && newWhiteboardInput.parentPath === node.path && (
            <div className="ml-8 p-1">
              <InputWithFocus
                placeholder="Nuevo whiteboard..."
                onNewItemSubmit={onNewWhiteboardSubmit}
                onNewItemCancel={onNewWhiteboardCancel}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface InputWithFocusProps {
  placeholder: string;
  onNewItemSubmit: (name: string) => void;
  onNewItemCancel: () => void;
}

export function InputWithFocus({ placeholder, onNewItemSubmit, onNewItemCancel }: InputWithFocusProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 10); 
    return () => clearTimeout(timer);
  }, []);

  return (
    <input
      ref={inputRef}
      type="text"
      placeholder={placeholder}
      className="bg-slate-900 text-white w-full outline-none px-1 rounded text-sm"
      onBlur={(e) => {
        if (e.currentTarget.value.trim()) {
          onNewItemSubmit(e.currentTarget.value)
        } else {
          onNewItemCancel()
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          onNewItemSubmit(e.currentTarget.value);
        }
        if (e.key === 'Escape') {
          onNewItemCancel();
        }
      }}
    />
  );
}