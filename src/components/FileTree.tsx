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
}

export function FileTree({ node, onNodeClick, activePath, newNoteInput, onNewNoteSubmit, onNewNoteCancel }: FileTreeProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Abrir la carpeta si la ruta activa o la ruta para la nueva nota está dentro de ella
  useEffect(() => {
    if (
      newNoteInput?.parentPath.startsWith(node.path) ||
      activePath.startsWith(node.path)
    ) {
      setIsOpen(true);
    }
  }, [newNoteInput, activePath, node.path]);

  return (
    <div className="ml-4">
      <div
        onClick={() => onNodeClick(node)}
        className={`truncate p-1 hover:bg-zinc-700 rounded cursor-pointer flex items-center text-sm ${
          activePath === node.path ? 'bg-zinc-600' : ''
        }`}
      >
        {node.type === 'folder' ? (
          <span className="mr-2 w-4 text-center" onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}>{isOpen ? '▼' : '►'}</span>
        ) : (
          <span className="mr-2 w-4 text-center">📄</span>
        )}
        {node.name}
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
            />
          ))}
          {/* Muestra el input si esta es la carpeta padre para la nueva nota */}
          {newNoteInput && newNoteInput.parentPath === node.path && (
            <div className="ml-8 p-1">
              {/* ¡USAMOS EL NUEVO COMPONENTE CON FOCO! */}
              <InputWithFocus
                onNewNoteSubmit={onNewNoteSubmit}
                onNewNoteCancel={onNewNoteCancel}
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
  onNewNoteSubmit: (name: string) => void;
  onNewNoteCancel: () => void;
}

function InputWithFocus({ onNewNoteSubmit, onNewNoteCancel }: InputWithFocusProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <input
      ref={inputRef}
      type="text"
      placeholder="Nueva nota..."
      className="bg-zinc-900 text-white w-full outline-none px-1 rounded"
      // ¡onBlur ahora llama a onNewNoteSubmit! Así no perdemos el valor.
      onBlur={(e) => onNewNoteSubmit(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          console.log('[FileTree] Enter. Valor a enviar:', e.currentTarget.value);
          onNewNoteSubmit(e.currentTarget.value);
        }
        if (e.key === 'Escape') {
          onNewNoteCancel();
        }
      }}
    />
  );
}