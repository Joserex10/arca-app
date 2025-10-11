/// <reference path="../src/vite-env.d.ts" />


import path from 'path';
import { useState, useRef } from 'react'
import { Editor } from './components/Editor'
import { FileTree, NewNoteInputState, InputWithFocus } from './components/FileTree'
import { FileNode } from './types'
import { TabBar } from './components/TabBar'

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

function getParentDir(fullPath: string, rootPath: string): string {
  if (!fullPath.substring(rootPath.length).includes('\\')) {
      return rootPath;
  }
  const segments = fullPath.split('\\');
  segments.pop();
  return segments.join('\\');
}


function App() {
  const [vaultRootPath, setVaultRootPath] = useState('')
  const [fileTree, setFileTree] = useState<FileNode[]>([])
  const [fileContent, setFileContent] = useState('')
  const [activePath, setActivePath] = useState(''); 
  const [newNoteInput, setNewNoteInput] = useState<NewNoteInputState | null>(null)
  const [newFolderInput, setNewFolderInput] = useState<NewNoteInputState | null>(null)
  const [openTabs, setOpenTabs] = useState<FileNode[]>([])
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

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
    if (node.type === 'file') {
      const content = await window.api.readFile(node.path, '');
      setFileContent(content);
      setActivePath(node.path);
      if (!openTabs.find(tab => tab.path === node.path)) {
        setOpenTabs([...openTabs, node]);
      }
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

  const handleTabClick = async (tabPath: string) => {
    // Si la pestaña ya está activa, no hagas nada
    if (tabPath === activePath) return;

    const content = await window.api.readFile(tabPath, '');
    setFileContent(content);
    setActivePath(tabPath);
  };

  const handleTabClose = (tabPathToClose: string) => {
    const tabIndex = openTabs.findIndex(tab => tab.path === tabPathToClose);
    const newTabs = openTabs.filter(tab => tab.path !== tabPathToClose);
    setOpenTabs(newTabs);

    if (activePath === tabPathToClose) {
      if (newTabs.length === 0) {
        setActivePath('');
        setFileContent('');
      } else {
        const newActiveIndex = Math.max(0, tabIndex - 1);
        handleTabClick(newTabs[newActiveIndex].path);
      }
    }
  };


  const handleCreateNoteRequest = () => {
  let parentPath = vaultRootPath;
  if (activePath) {
    const activeNode = findNode(fileTree, activePath);
    if (activeNode) {
      if (activeNode.type === 'folder') {
        parentPath = activeNode.path;
      } else {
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
  if (!newNoteInput) return;
  const parentPath = newNoteInput.parentPath;
  setNewNoteInput(null);

  if (!name || !name.trim()) {
    console.log("Creación cancelada: nombre vacío.");
    return;
  }

  const result = await window.api.createNote(parentPath, name.trim());
  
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
    
    const itemType = nodeToDelete.type === 'folder' ? 'la carpeta' : 'la nota';
    const warning = nodeToDelete.type === 'folder' ? '\n\n¡ATENCIÓN! Se eliminará todo su contenido de forma permanente.' : '';
    
    if (confirm(`¿Estás seguro de que quieres eliminar ${itemType} "${nodeToDelete.name}"?${warning}`)) {
      const result = await window.api.deleteItem(activePath); // Usamos la nueva API
      window.api.focusWindow();
      if (result.success) {
        setActivePath('');
        setFileContent('');
        handleTabClose(activePath); 
        const refreshResult = await window.api.refreshTree(vaultRootPath);
        if (refreshResult.success) {
          setFileTree(refreshResult.tree);
        }
      } else if (result.error) {
        alert(`Error al eliminar: ${result.error}`);
      }
    } else {
        window.api.focusWindow();
    }
  };

  const handleRenameSubmit = async (oldPath: string, newName: string) => {
    if (!newName || !newName.trim()) {
      return;
    }

    const result = await window.api.renameItem(oldPath, newName.trim());

    if (result.success) {
      if (activePath === oldPath && result.newPath) {
        setActivePath(result.newPath);
      }
      
      const refreshResult = await window.api.refreshTree(vaultRootPath);
      if (refreshResult.success) {
        setFileTree(refreshResult.tree);
        setOpenTabs(prevTabs =>
      prevTabs.map(tab =>
        tab.path === oldPath
          ? { ...tab, path: result.newPath!, name: newName.trim() }
          : tab
      )
    );

    if (activePath === oldPath && result.newPath) {
      setActivePath(result.newPath);
    }
      }
    } else if (result.error) {
      alert(`Error al renombrar: ${result.error}`);
      window.api.focusWindow();
    }
  };

  const handleRefreshTree = async () => {
    if (!vaultRootPath) return;

    const result = await window.api.refreshTree(vaultRootPath);
    if (result.success) {
      setFileTree(result.tree);
      console.log('Árbol de archivos refrescado.');
    } else {
      alert('Hubo un error al intentar refrescar el explorador de archivos.');
      window.api.focusWindow(); // Reutilizamos nuestra función de foco aquí por si acaso
    }
  };

  const handleDropItem = async (sourcePath: string, destinationFolderPath: string) => {
    if (sourcePath === destinationFolderPath) return;

    if (destinationFolderPath.startsWith(sourcePath + path.sep)) {
        alert("No se puede mover una carpeta dentro de sí misma.");
        window.api.focusWindow();
        return;
    }

    const result = await window.api.moveItem(sourcePath, destinationFolderPath);

    if (result.success) {
      handleRefreshTree();
    } else if (result.error) {
      alert(`Error al mover: ${result.error}`);
      window.api.focusWindow();
    }
  };

  return (
    <main className="bg-zinc-900 text-white h-screen flex">
      <aside className="w-64 bg-zinc-800 p-4 flex flex-col"
        onDragOver={(e) => {
          e.preventDefault(); // Permite soltar
        }}
        onDrop={(e) => {
          e.preventDefault();
          const sourcePath = e.dataTransfer.getData('text/plain');
          if (sourcePath) { // Asegúrate de que hay algo que soltar
            handleDropItem(sourcePath, vaultRootPath); // Llama a la función con la ruta raíz de la bóveda
          }
        }}
      >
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
              onDropItem={handleDropItem}
            />
          ))}
          {newNoteInput && newNoteInput.parentPath === vaultRootPath && (
            <div className="p-1">
              <InputWithFocus
                  placeholder="Nueva nota..."
                  onNewItemSubmit={handleNewNoteSubmit}
                  onNewItemCancel={() => setNewNoteInput(null)}
              />
            </div>
          )}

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
      <section className="flex-1 flex flex-col"> {/* <-- Añadido flex y flex-col */}
        {openTabs.length > 0 ? (
          <>
            <TabBar 
              tabs={openTabs}
              activeTabPath={activePath}
              onTabClick={handleTabClick}
              onTabClose={handleTabClose}
            />
            <Editor value={fileContent} onChange={handleContentChange} />
          </>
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