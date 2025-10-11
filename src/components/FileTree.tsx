import { useState, useRef, useEffect } from 'react';
import { FileNode } from '../types'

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
}

export function FileTree({ node, onNodeClick, activePath, newNoteInput, onNewNoteSubmit, onNewNoteCancel, newFolderInput, onNewFolderSubmit, onNewFolderCancel, onRenameSubmit,onDropItem  }: FileTreeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (
      newNoteInput?.parentPath.startsWith(node.path) ||
      newFolderInput?.parentPath.startsWith(node.path) ||
      activePath.startsWith(node.path)
    ) {
      setIsOpen(true);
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
    if (newName !== node.name) {
      onRenameSubmit(node.path, newName);
    }
  };

  return (
    <div className="ml-4">
      <div
        draggable="true" // 1. Hacer el elemento arrastrable

        onDragStart={(e) => { // 2. Cuando se empieza a arrastrar
          e.stopPropagation();
          e.dataTransfer.setData('text/plain', node.path); // Guardamos la ruta del item que arrastramos
        }}

        onDragOver={(e) => { // 3. Cuando un item arrastrado pasa por encima
          e.preventDefault(); // ¡MUY IMPORTANTE! Permite que se pueda soltar aquí.
          e.stopPropagation();
          if (node.type === 'folder') { // Solo permitimos soltar sobre carpetas
            setIsDragOver(true);
          }
        }}

        onDragLeave={(e) => { // 4. Cuando el item arrastrado sale de esta zona
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(false);
        }}
        
        onDrop={(e) => { // 5. Cuando se suelta el item aquí
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(false);

          if (node.type === 'folder') {
            const sourcePath = e.dataTransfer.getData('text/plain');
            onDropItem(sourcePath, node.path); // Llamamos a la función principal
          }
        }}



        onClick={() => onNodeClick(node)}
        onContextMenu={(e) => {
          e.preventDefault();
          setIsRenaming(true);
        }}

        
        className={`truncate p-1 hover:bg-zinc-700 rounded cursor-pointer flex items-center text-sm transition-colors duration-100
          ${activePath === node.path ? 'bg-zinc-600' : ''}
          ${isDragOver ? 'bg-blue-500/30 ring-1 ring-blue-400' : ''} 
        `}
      >
        {node.type === 'folder' ? (
          <span className="mr-2 w-4 text-center" onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}>{isOpen ? '▼' : '►'}</span>
        ) : (
          <span className="mr-2 w-4 text-center">📄</span>
        )}
        {isRenaming ? (
          <input
            ref={renameInputRef}
            type="text"
            defaultValue={node.name}
            className="bg-zinc-900 text-white w-full outline-none px-1 rounded"
            onBlur={(e) => handleRename(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename(e.currentTarget.value);
              if (e.key === 'Escape') setIsRenaming(false);
            }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          node.name
        )}
      </div>

      {isOpen && (
        <div>
          {/* Renderiza los hijos de la carpeta */}
          {node.children && node.children.map((childNode) => (
            <FileTree
              key={childNode.path}
              node={childNode}
              onNodeClick={onNodeClick}
              activePath={activePath}
              newNoteInput={newNoteInput}
              onNewNoteSubmit={onNewNoteSubmit}
              onNewNoteCancel={onNewNoteCancel}
              newFolderInput={newFolderInput}
              onNewFolderSubmit={onNewFolderSubmit}
              onNewFolderCancel={onNewFolderCancel}
              onRenameSubmit={onRenameSubmit}
              onDropItem={onDropItem}
            />
          ))}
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
  }, 0);
  return () => clearTimeout(timer);
}, []);

  return (
    <input
      ref={inputRef}
      type="text"
      placeholder={placeholder}
      className="bg-zinc-900 text-white w-full outline-none px-1 rounded text-sm" // Añadido text-sm
      onBlur={(e) => onNewItemSubmit(e.currentTarget.value)}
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