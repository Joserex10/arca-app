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
}

export function FileTree({ node, onNodeClick, activePath, newNoteInput, onNewNoteSubmit, onNewNoteCancel, newFolderInput, onNewFolderSubmit, onNewFolderCancel, onRenameSubmit  }: FileTreeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const renameInputRef = useRef<HTMLInputElement>(null);

  // Abrir la carpeta si la ruta activa o la ruta para la nueva nota está dentro de ella
  useEffect(() => {
    if (
      newNoteInput?.parentPath.startsWith(node.path) ||
      newFolderInput?.parentPath.startsWith(node.path) ||
      activePath.startsWith(node.path)
    ) {
      setIsOpen(true);
    }
  }, [newNoteInput, newFolderInput, activePath, node.path]);

  // --- AÑADE ESTE OTRO useEffect PARA EL FOCO ---
  useEffect(() => {
    if (isRenaming) {
      renameInputRef.current?.focus();
      // Selecciona el texto del input sin la extensión para facilitar el renombrado
      const nameWithoutExt = node.type === 'file' ? node.name.substring(0, node.name.lastIndexOf('.')) : node.name;
      renameInputRef.current?.setSelectionRange(0, nameWithoutExt.length);
    }
  }, [isRenaming, node.name, node.type]);

  const handleRename = (newName: string) => {
    setIsRenaming(false); // Sal del modo renombrar
    // No renombres si el nombre no ha cambiado
    if (newName !== node.name) {
      onRenameSubmit(node.path, newName);
    }
  };

  return (
    <div className="ml-4">
      <div
        onClick={() => onNodeClick(node)}
        onContextMenu={(e) => {
          e.preventDefault(); // Previene el menú contextual del navegador
          setIsRenaming(true);
        }}
        className={`truncate p-1 hover:bg-zinc-700 rounded cursor-pointer flex items-center text-sm ${
          activePath === node.path ? 'bg-zinc-600' : ''
        }`}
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
            onClick={(e) => e.stopPropagation()} // Evita que el click en el input se propague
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
            />
          ))}
          {/* Muestra el input si esta es la carpeta padre para la nueva nota */}
          {newNoteInput && newNoteInput.parentPath === node.path && (
            <div className="ml-8 p-1">
              {/* ¡USAMOS EL NUEVO COMPONENTE CON FOCO! */}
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

// --- NUEVO COMPONENTE AUXILIAR AL FINAL DEL ARCHIVO ---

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
  }, 0); // 0ms es suficiente para ponerlo al final de la cola de eventos.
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