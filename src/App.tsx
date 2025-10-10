/// <reference path="../src/vite-env.d.ts" />

import { useState, useRef } from 'react'
import { Editor } from './components/Editor'
import { FileTree, NewNoteInputState } from './components/FileTree'
import { FileNode } from './types'

// Función auxiliar para encontrar un nodo en el árbol
function findNode(nodes: FileNode[], path: string): FileNode | null {
  for (const node of nodes) {
    if (node.path === path) return node;
    if (node.children) {
      const found = findNode(node.children, path);
      if (found) return found;
    }
  }
  return null;
}

// Función auxiliar para obtener la ruta del directorio padre
function getParentDir(fullPath: string, rootPath: string): string {
  // Maneja el caso de que el archivo esté directamente en la raíz
  if (!fullPath.substring(rootPath.length).includes('\\')) {
      return rootPath;
  }
  const segments = fullPath.split('\\');
  segments.pop(); // Elimina el nombre del archivo
  return segments.join('\\');
}


function App() {
  const [vaultRootPath, setVaultRootPath] = useState('')
  const [fileTree, setFileTree] = useState<FileNode[]>([])
  const [fileContent, setFileContent] = useState('')
  const [activePath, setActivePath] = useState('')
  const [newNoteInput, setNewNoteInput] = useState<NewNoteInputState | null>(null)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // --- FUNCIONES COMPLETAS ---

  const handleOpenVault = async () => {
    const vaultData = await window.api.openFolderDialog()
    if (vaultData && vaultData.name) {
      setVaultRootPath(vaultData.path)
      setFileTree(vaultData.tree)
      setActivePath('')
      setFileContent('')
    }
  }

  const handleNodeClick = async (node: FileNode) => {
    setActivePath(node.path);
    if (node.type === 'file') {
      const content = await window.api.readFile(node.path, '');
      setFileContent(content);
    }
  };

  const handleContentChange = (newContent: string) => {
    setFileContent(newContent)
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    if (!activePath) return
    saveTimeoutRef.current = setTimeout(() => {
      window.api.saveFile(activePath, '', newContent)
      console.log('Guardado:', activePath)
    }, 1000)
  }

  // ¡NUEVA LÓGICA DE CREACIÓN CONTEXTUAL!
  const handleCreateNoteRequest = () => {
  let parentPath = vaultRootPath; // Por defecto, la raíz
  if (activePath) {
    const activeNode = findNode(fileTree, activePath);
    if (activeNode) {
      // Si el nodo activo es una carpeta, esa es la carpeta padre.
      // Si es un archivo, necesitamos encontrar SU carpeta padre en el árbol.
      if (activeNode.type === 'folder') {
        parentPath = activeNode.path;
      } else {
        // Buscamos el padre del archivo activo
        const findParent = (nodes: FileNode[], childPath: string): FileNode | null => {
          for (const node of nodes) {
            if (node.children?.some(child => child.path === childPath)) {
              return node;
            }
            if (node.children) {
              const found = findParent(node.children, childPath);
              if (found) return found;
            }
          }
          return null;
        }
        const parentNode = findParent(fileTree, activeNode.path);
        if (parentNode) {
          parentPath = parentNode.path;
        }
      }
    }
  }
  setNewNoteInput({ parentPath });
};

  const handleNewNoteSubmit = async (name: string) => {
    console.log('[App] handleNewNoteSubmit. Nombre recibido:', name);
  // 1. Inmediatamente después de ser llamada, oculta el input para evitar doble envío.
  if (!newNoteInput) return; // Si ya se está procesando, no hagas nada
  const parentPath = newNoteInput.parentPath; // Guarda la ruta antes de limpiar
  setNewNoteInput(null);

  // 2. Valida el nombre. Si está vacío, simplemente termina.
  if (!name || !name.trim()) {
    console.log("Creación cancelada: nombre vacío.");
    return;
  }

  // 3. Llama al backend con los datos correctos.
  const result = await window.api.createNote(parentPath, name.trim());
  
  // 4. Procesa el resultado.
  if (result.success) {
    const refreshResult = await window.api.refreshTree(vaultRootPath);
    if (refreshResult.success) {
      setFileTree(refreshResult.tree);
    }
    if (result.filePath) {
      const content = await window.api.readFile(result.filePath, '');
      setFileContent(content);
      setActivePath(result.filePath);
    }
  } else if (result.error) {
    alert(`Error: ${result.error}`);
  }
};

  const handleDeleteNote = async () => {
    if (!activePath) return

    const nodeToDelete = findNode(fileTree, activePath);
    if (!nodeToDelete || nodeToDelete.type !== 'file') {
        alert("Por favor, selecciona un archivo para eliminar.");
        return;
    }

    if (confirm(`¿Estás seguro de que quieres eliminar esta nota?\n${activePath}`)) {
      const result = await window.api.deleteNote(activePath)
      if (result.success) {
        setActivePath('')
        setFileContent('')
        const refreshResult = await window.api.refreshTree(vaultRootPath)
        if (refreshResult.success) {
          setFileTree(refreshResult.tree)
        }
      } else if (result.error) {
        alert(`Error al eliminar la nota: ${result.error}`)
      }
    }
  }

  return (
    <main className="bg-zinc-900 text-white h-screen flex">
      <aside className="w-64 bg-zinc-800 p-4 flex flex-col">
        <button onClick={handleOpenVault} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded w-full mb-4">
          Abrir Bóveda
        </button>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-bold text-lg">Explorador</h2>
          <div className="flex space-x-2">
            <button onClick={handleCreateNoteRequest} disabled={!vaultRootPath} className="p-1 hover:bg-zinc-700 rounded disabled:opacity-50" title="Nueva Nota">+</button>
            <button onClick={handleDeleteNote} disabled={!activePath} className="p-1 hover:bg-zinc-700 rounded disabled:opacity-50" title="Eliminar Nota">🗑️</button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {/* ¡YA NO USAMOS EL NODO FALSO "ROOT"! */}
          {fileTree.map((node) => (
            <FileTree
              key={node.path}
              node={node}
              onNodeClick={handleNodeClick}
              activePath={activePath}
              newNoteInput={newNoteInput}
              onNewNoteSubmit={handleNewNoteSubmit}
              onNewNoteCancel={() => setNewNoteInput(null)}
            />
          ))}
          {/* Añadimos el input para la raíz por separado */}
          {newNoteInput && newNoteInput.parentPath === vaultRootPath && (
            <div className="p-1"> {/* Eliminado ml-4 para que esté alineado a la izquierda */}
              <input
                type="text"
                autoFocus
                placeholder="Nueva nota..."
                className="bg-zinc-900 text-white w-full outline-none px-1 rounded text-sm"
                onBlur={() => setNewNoteInput(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleNewNoteSubmit(e.currentTarget.value);
                  if (e.key === 'Escape') setNewNoteInput(null);
                }}
              />
            </div>
          )}
        </div>
      </aside>
      <section className="flex-1">
        {/* Lógica de renderizado del editor sin cambios */}
        {findNode(fileTree, activePath)?.type === 'file' ? (
          <Editor value={fileContent} onChange={handleContentChange} />
        ) : (
          <div className="flex items-center justify-center h-full text-zinc-500">
            Selecciona o crea una nota para comenzar...
          </div>
        )}
      </section>
    </main>
  );
}

export default App;