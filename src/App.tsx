/// <reference path="../src/vite-env.d.ts" />

import { useState, useRef } from 'react'
import { Editor } from './components/Editor'
import { FileTree, NewNoteInputState, InputWithFocus } from './components/FileTree'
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
  const [newFolderInput, setNewFolderInput] = useState<NewNoteInputState | null>(null)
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

const handleCreateFolderRequest = () => {
    let parentPath = vaultRootPath;
    if (activePath) {
      const activeNode = findNode(fileTree, activePath);
      if (activeNode) {
        parentPath = activeNode.type === 'folder' ? activeNode.path : getParentDir(activeNode.path, vaultRootPath);
      }
    }
    setNewFolderInput({ parentPath });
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
    window.api.focusWindow();
  }
};

  const handleNewFolderSubmit = async (name: string) => {
    if (!newFolderInput) return;
    const parentPath = newFolderInput.parentPath;
    setNewFolderInput(null);

    if (!name || !name.trim()) {
      return;
    }

    const result = await window.api.createFolder(parentPath, name.trim());
    if (result.success) {
      const refreshResult = await window.api.refreshTree(vaultRootPath);
      if (refreshResult.success) {
        setFileTree(refreshResult.tree);
      }
    } else if (result.error) {
      alert(`Error: ${result.error}`);
      window.api.focusWindow();
    }
  };

  const handleDeleteItem = async () => {
    if (!activePath) return;

    const nodeToDelete = findNode(fileTree, activePath);
    if (!nodeToDelete) return;
    
    // Mensaje de confirmación dinámico
    const itemType = nodeToDelete.type === 'folder' ? 'la carpeta' : 'la nota';
    const warning = nodeToDelete.type === 'folder' ? '\n\n¡ATENCIÓN! Se eliminará todo su contenido de forma permanente.' : '';
    
    if (confirm(`¿Estás seguro de que quieres eliminar ${itemType} "${nodeToDelete.name}"?${warning}`)) {
      const result = await window.api.deleteItem(activePath); // Usamos la nueva API
      window.api.focusWindow();
      if (result.success) {
        setActivePath('');
        setFileContent('');
        const refreshResult = await window.api.refreshTree(vaultRootPath);
        if (refreshResult.success) {
          setFileTree(refreshResult.tree);
        }
      } else if (result.error) {
        alert(`Error al eliminar: ${result.error}`);
      }
    } else {
        // Si el usuario cancela, también es bueno devolver el foco por si acaso.
        window.api.focusWindow();
    }
  };

  const handleRenameSubmit = async (oldPath: string, newName: string) => {
    // Validación simple para no enviar nombres vacíos
    if (!newName || !newName.trim()) {
      return;
    }

    const result = await window.api.renameItem(oldPath, newName.trim());

    if (result.success) {
      // Si el archivo renombrado era el que estaba activo, actualizamos la ruta activa
      if (activePath === oldPath && result.newPath) {
        setActivePath(result.newPath);
      }
      
      const refreshResult = await window.api.refreshTree(vaultRootPath);
      if (refreshResult.success) {
        setFileTree(refreshResult.tree);
      }
    } else if (result.error) {
      alert(`Error al renombrar: ${result.error}`);
      window.api.focusWindow();
    }
  };

  const handleRefreshTree = async () => {
    if (!vaultRootPath) return; // No hacer nada si no hay bóveda abierta

    const result = await window.api.refreshTree(vaultRootPath);
    if (result.success) {
      setFileTree(result.tree);
      console.log('Árbol de archivos refrescado.');
    } else {
      alert('Hubo un error al intentar refrescar el explorador de archivos.');
      window.api.focusWindow(); // Reutilizamos nuestra función de foco aquí por si acaso
    }
  };

  return (
    <main className="bg-zinc-900 text-white h-screen flex">
      <aside className="w-64 bg-zinc-800 p-4 flex flex-col">
        <button onClick={handleOpenVault} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded w-full mb-4">
          Abrir Bóveda
        </button>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-bold text-lg">Explorador</h2>
          <div className="flex space-x-2">
            <button 
              onClick={handleRefreshTree} 
              disabled={!vaultRootPath} 
              className="p-1 hover:bg-zinc-700 rounded disabled:opacity-50" 
              title="Refrescar Explorador"
            >
              🔄
            </button>
            <button onClick={handleCreateFolderRequest} disabled={!vaultRootPath} className="p-1 hover:bg-zinc-700 rounded disabled:opacity-50" title="Nueva Carpeta">📁</button>
            <button onClick={handleCreateNoteRequest} disabled={!vaultRootPath} className="p-1 hover:bg-zinc-700 rounded disabled:opacity-50" title="Nueva Nota">+</button>
            <button onClick={handleDeleteItem} disabled={!activePath} className="p-1 hover:bg-zinc-700 rounded disabled:opacity-50" title="Eliminar">🗑️</button>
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
              newFolderInput={newFolderInput}
              onNewFolderSubmit={handleNewFolderSubmit}
              onNewFolderCancel={() => setNewFolderInput(null)}
              onRenameSubmit={handleRenameSubmit}
            />
          ))}
          {/* Añadimos el input para la raíz por separado */}
          {newNoteInput && newNoteInput.parentPath === vaultRootPath && (
            <div className="p-1">
              <InputWithFocus
                  placeholder="Nueva nota..."
                  onNewItemSubmit={handleNewNoteSubmit}
                  onNewItemCancel={() => setNewNoteInput(null)}
              />
            </div>
          )}

          {/* CÓDIGO NUEVO: Input para crear CARPETA en la raíz */}
          {newFolderInput && newFolderInput.parentPath === vaultRootPath && (
            <div className="p-1">
              <InputWithFocus
                  placeholder="Nueva carpeta..."
                  onNewItemSubmit={handleNewFolderSubmit}
                  onNewItemCancel={() => setNewFolderInput(null)}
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