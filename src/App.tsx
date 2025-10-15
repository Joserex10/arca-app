/// <reference path="../src/vite-env.d.ts" />

import { Menu, Transition } from '@headlessui/react'; 
import { Fragment } from 'react';
import { Search, RefreshCw, Plus, Trash2, File, Folder, Projector, ClipboardEdit, PanelLeftClose, PanelLeftOpen, ChevronLeft } from 'lucide-react';

import { TextAlign } from '@tiptap/extension-text-align';
import { FontFamily } from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import { Underline } from '@tiptap/extension-underline';
import { Strike } from '@tiptap/extension-strike';

import { Image } from '@tiptap/extension-image';
import { FaProjectDiagram } from 'react-icons/fa'; 
import { CanvasView } from './components/CanvasView';

import { CharacterCount } from '@tiptap/extension-character-count';
import { StatusBar } from './components/StatusBar';
import { FaSearch } from 'react-icons/fa';
import { SearchModal } from './components/SearchModal';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { marked } from 'marked';
import TurndownService from 'turndown';
import path from 'path';
import { useState, useRef, useEffect } from 'react';
import { Editor } from './components/Editor';
import { EditorToolbar } from './components/EditorToolbar';

import { FileTree, NewNoteInputState, InputWithFocus } from './components/FileTree';
import { FileNode } from './types';
import { TabBar } from './components/TabBar';

import { FaChalkboard } from 'react-icons/fa'; 
import { WhiteboardView } from './components/WhiteboardView';

import { WelcomeScreen } from './components/WelcomeScreen';

import { ConfirmationModal } from './components/ConfirmationModal';
import { AlertModal } from './components/AlertModal';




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
  if (!fullPath.substring(rootPath.length).includes(path.sep)) {
      return rootPath;
  }
  const segments = fullPath.split(path.sep);
  segments.pop();
  return segments.join(path.sep);
}



function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [vaultRootPath, setVaultRootPath] = useState('');
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [activePath, setActivePath] = useState('');
  const [newNoteInput, setNewNoteInput] = useState<NewNoteInputState | null>(null);
  const [newFolderInput, setNewFolderInput] = useState<NewNoteInputState | null>(null);
  const [openTabs, setOpenTabs] = useState<FileNode[]>([]);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [stats, setStats] = useState({ words: 0, characters: 0 });
  const [newCanvasInput, setNewCanvasInput] = useState<NewNoteInputState | null>(null);
  const [newWhiteboardInput, setNewWhiteboardInput] = useState<NewNoteInputState | null>(null);
  const [recentVaults, setRecentVaults] = useState<string[]>([]);
  const [modalState, setModalState] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}, 
  });

  const toggleSidebar = () => {
  setIsSidebarOpen(!isSidebarOpen);
  };

  const closeModal = () => {
    setModalState(prevState => ({ ...prevState, isOpen: false }));
  };

  const [alertModalState, setAlertModalState] = useState({
    isOpen: false,
    title: '',
    message: '',
  });

  const closeAlertModal = () => {
    setAlertModalState(prevState => ({ ...prevState, isOpen: false }));
  };


  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
        codeBlock: false,
        strike: false,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'], 
      }),
      TextStyle, 
      FontFamily,
      Underline,
      Strike,
      CharacterCount,
      Image,
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-invert prose-lg focus:outline-none max-w-none',
      },
      spellcheck: 'true',
      handlePaste: (view, event, slice) => {
      const items = event.clipboardData?.items;
      if (!items) return false; // Si no hay nada que pegar, deja que TipTap maneje el texto

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (!file) continue;

          event.preventDefault(); // Detenemos el pegado por defecto

          // Usamos la misma lógica que en el lienzo para guardar la imagen
          const reader = new FileReader();
          reader.onload = async (e) => {
          const imageData = e.target?.result as string;
          if (imageData) {
            const result = await window.api.saveImageAsset(vaultRootPath, imageData);
            if (result.success && result.path) {

              // --- INICIO DE LA CORRECCIÓN ---
              // 1. Convertimos la ruta relativa a una URL segura
              const imageUrl = await window.api.getAssetUrl(vaultRootPath, result.path);

              // 2. Usamos la URL segura para crear el nodo de imagen
              if (imageUrl) {
                const { schema } = view.state;
                const node = schema.nodes.image.create({ src: imageUrl });
                const transaction = view.state.tr.replaceSelectionWith(node);
                view.dispatch(transaction);
              }
              // --- FIN DE LA CORRECCIÓN ---
            }
          }
        };
          reader.readAsDataURL(file);
          return true; // Indicamos que hemos manejado el evento
        }
      }
      return false; // Si no se pegó una imagen, deja que TipTap maneje el texto
    },
    },

    onUpdate: ({ editor }) => {
      // La lógica para las estadísticas se mantiene igual
      const characterCountStats = editor.storage.characterCount;
      setStats({ words: characterCountStats.words(), characters: characterCountStats.characters() });

      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      if (!activePath) return;

      saveTimeoutRef.current = setTimeout(() => {
        // --- INICIO DE LA LÓGICA CORREGIDA ---
        // 1. CREAMOS y CONFIGURAMOS turndownService AQUÍ DENTRO
        const turndownService = new TurndownService({ headingStyle: 'atx' });

        const blockTagsToPreserve = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
        turndownService.keep(blockTagsToPreserve);

        turndownService.addRule('textAlign', {
          filter: (node: HTMLElement) => blockTagsToPreserve.map(tag => tag.toUpperCase()).includes(node.nodeName) && node.getAttribute('style')?.includes('text-align'),
          replacement: (content: string, node: HTMLElement) => node.outerHTML
        });

        // 2. La regla para las imágenes AHORA SÍ TIENE ACCESO a vaultRootPath
        turndownService.addRule('localImages', {
          filter: (node: HTMLElement) => node.nodeName === 'IMG' && node.getAttribute('src')?.startsWith('arca-asset://'),
          replacement: (content: string, node: HTMLElement) => {
            const src = node.getAttribute('src') || '';
            const fullPath = decodeURIComponent(src.replace('arca-asset://', ''));
            const normalizedFullPath = fullPath.replace(/\\/g, '/');
            const normalizedVaultPath = vaultRootPath.replace(/\\/g, '/'); // vaultRootPath está disponible aquí

            if (normalizedFullPath.startsWith(normalizedVaultPath)) {
              const relativePath = normalizedFullPath.substring(normalizedVaultPath.length + 1);
              return `![](${relativePath})`;
            }
            return '';
          }
        });

        // 3. Usamos la nueva instancia para convertir el HTML
        const markdownContent = turndownService.turndown(editor.getHTML());
        window.api.saveFile(activePath, '', markdownContent);
        console.log('Nota guardada:', activePath);
        // --- FIN DE LA LÓGICA CORREGIDA ---

      }, 1000);
    },
  });

  useEffect(() => {
    window.api.getRecentVaults().then(setRecentVaults);
  }, []);

  const handleOpenRecentVault = async (path: string) => {
  const vaultData = await window.api.openRecentVault(path);
  if (vaultData) {
    setVaultRootPath(vaultData.path);
    setFileTree(vaultData.tree);
    window.api.getRecentVaults().then(setRecentVaults);
  } else {
    setAlertModalState({
      isOpen: true,
      title: 'Error de Sincronización',
      message: 'No se pudo abrir la bóveda. Puede que haya sido movida o eliminada..'
    });
    window.api.getRecentVaults().then(setRecentVaults);
  }
}

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (isSearchOpen && searchTerm.trim() !== '' && vaultRootPath) {
      searchTimeoutRef.current = setTimeout(async () => {
        const results = await window.api.searchVault(vaultRootPath, searchTerm);
        setSearchResults(results);
      }, 300); 
    } else {
      setSearchResults([]);
    }
  }, [searchTerm, isSearchOpen, vaultRootPath]);

  const refreshFileTree = async () => {
  if (!vaultRootPath) return;
  const refreshResult = await window.api.refreshTree(vaultRootPath);
  if (refreshResult.success) {
    setFileTree(refreshResult.tree);
  }
  };

  const handleSearchResultClick = (filePath: string) => {
    const node = findNode(fileTree, filePath);
    if (node) {
      handleNodeClick(node);
    } else {
      console.warn("El nodo del resultado de búsqueda no se encontró en el árbol de archivos.");
    }
    
    setIsSearchOpen(false);
    setSearchTerm('');
    setSearchResults([]);
  };

useEffect(() => {
  if (!editor) return;

  // CÓDIGO CORREGIDO Y FINAL
const loadContent = async () => {
  if (activePath && activePath.endsWith('.md')) {
    try {
      const markdownContent = await window.api.readFile(activePath, '');
      let htmlContent = await marked.parse(markdownContent);

      // --- LÓGICA DE HIDRATACIÓN ROBUSTA ---
      // Esta regex encuentra la etiqueta <img> completa y captura solo la ruta relativa
      const imageRegex = /<img[^>]*src="(assets\/[^"]+)"[^>]*>/g;
      const matches = [...htmlContent.matchAll(imageRegex)];

      if (matches.length > 0) {
        const promises = matches.map(async (match) => {
          const fullOldTag = match[0];    // La etiqueta <img> completa (ej: <img src="..." alt="">)
          const relativePath = match[1];  // Solo la ruta (ej: assets/image.png)
          
          const secureUrl = await window.api.getAssetUrl(vaultRootPath, relativePath);
          
          // Creamos una etiqueta <img> nueva y limpia
          const newTag = secureUrl ? `<img src="${secureUrl}">` : fullOldTag;
          
          return { oldTag: fullOldTag, newTag };
        });

        const replacements = await Promise.all(promises);

        // Reemplazamos la etiqueta completa, no solo una parte
        for (const { oldTag, newTag } of replacements) {
          htmlContent = htmlContent.replace(oldTag, newTag);
        }
      }
      
      editor.commands.setContent(htmlContent, { emitUpdate: false });

    } catch (error) {
      console.error("Error al cargar o parsear el archivo:", error);
      editor.commands.setContent("<p>Error al cargar el archivo.</p>", { emitUpdate: false });
    }
  } else {
    editor.commands.clearContent(false); 
    setStats({ words: 0, characters: 0 });
  }
};

  loadContent();
}, [activePath, editor]);

  useEffect(() => {
    const loadLastVault = async () => {
      const vaultData = await window.api.getLastOpenedVault();
      if (vaultData && vaultData.name) {
        setVaultRootPath(vaultData.path);
        setFileTree(vaultData.tree);
      }
    };

    loadLastVault();
  }, []);

  const handleOpenVault = async () => {
    const vaultData = await window.api.openFolderDialog();
    if (vaultData && vaultData.name) {
      setVaultRootPath(vaultData.path);
      setFileTree(vaultData.tree);
      setActivePath('');
      editor?.commands.clearContent();
    }
  };

  const handleNodeClick = (node: FileNode) => {
  if (node.type === 'file') {
    setActivePath(node.path);
    if (!openTabs.find(tab => tab.path === node.path)) {
      setOpenTabs([...openTabs, node]);
    }
  } else {
    setActivePath(node.path);
  }
};

  const handleTabClick = (tabPath: string) => {
    if (tabPath === activePath) return;
    setActivePath(tabPath);
  };

  const handleTabClose = (tabPathToClose: string) => {
    const tabIndex = openTabs.findIndex(tab => tab.path === tabPathToClose);
    const newTabs = openTabs.filter(tab => tab.path !== tabPathToClose);
    setOpenTabs(newTabs);

    if (activePath === tabPathToClose) {
      if (newTabs.length === 0) {
        setActivePath('');
      } else {
        const newActiveIndex = Math.max(0, tabIndex - 1);
        setActivePath(newTabs[newActiveIndex].path);
      }
    }
  };

  const handleCreateNoteRequest = () => {
    let parentPath = vaultRootPath;
    if (activePath) {
      const activeNode = findNode(fileTree, activePath);
      if (activeNode) {
        parentPath = activeNode.type === 'folder' ? activeNode.path : getParentDir(activeNode.path, vaultRootPath);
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
  if (!newNoteInput) return;
  const { parentPath } = newNoteInput;
  setNewNoteInput(null);
  if (!name || !name.trim()) return;

  const result = await window.api.createNote(parentPath, name.trim());
  if (result.success && result.filePath) {
    await refreshFileTree();
    
    const noteNameWithExt = name.trim().endsWith('.md') ? name.trim() : `${name.trim()}.md`;
    const newNode: FileNode = { name: noteNameWithExt, path: result.filePath, type: 'file' };
    if (!openTabs.find(tab => tab.path === result.filePath)) {
        setOpenTabs(prevTabs => [...prevTabs, newNode]);
    }
    setActivePath(result.filePath);
  } else if (result.error) {
    setAlertModalState({ isOpen: true, title: 'Error al Crear', message: result.error });
    window.api.focusWindow();
  }
};

  const handleNewFolderSubmit = async (name: string) => {
  if (!newFolderInput) return;
  const { parentPath } = newFolderInput;
  setNewFolderInput(null);
  if (!name || !name.trim()) return;

  const result = await window.api.createFolder(parentPath, name.trim());
  if (result.success) {
    await refreshFileTree();
  } else if (result.error) {
    setAlertModalState({ isOpen: true, title: 'Error', message: result.error });
    window.api.focusWindow();
  }
};

  const handleDeleteItem = async () => {
    if (!activePath) return;
    const nodeToDelete = findNode(fileTree, activePath);
    if (!nodeToDelete) return;

    const itemType = nodeToDelete.type === 'folder' ? 'la carpeta' : 'la nota';
    const warning = nodeToDelete.type === 'folder' 
      ? '¡ATENCIÓN! Se eliminará todo su contenido de forma permanente.' 
      : 'Esta acción no se puede deshacer.';

    setModalState({
      isOpen: true,
      title: `¿Eliminar ${itemType} "${nodeToDelete.name}"?`,
      message: warning,
      onConfirm: async () => {
        const result = await window.api.deleteItem(activePath);
        if (result.success) {
          handleTabClose(activePath);
          await refreshFileTree();
        } else if (result.error) {
          setAlertModalState({ isOpen: true, title: 'Error al Eliminar', message: result.error }); 
        }
      }
    });
  };

  const handleRenameSubmit = async (oldPath: string, newName: string) => {
    if (!newName || !newName.trim()) return;

    const result = await window.api.renameItem(oldPath, newName.trim());

    if (result.success && result.newPath) {
      const finalNewName = newName.trim();
      setOpenTabs(prevTabs =>
        prevTabs.map(tab =>
          tab.path === oldPath
            ? { ...tab, path: result.newPath!, name: finalNewName.endsWith('.md') || findNode(fileTree, oldPath)?.type === 'folder' ? finalNewName : `${finalNewName}.md` }
            : tab
        )
      );
      if (activePath === oldPath) {
        setActivePath(result.newPath);
      }
      const refreshResult = await window.api.refreshTree(vaultRootPath);
      if (refreshResult.success) setFileTree(refreshResult.tree);
    } else if (result.error) {
      setAlertModalState({ isOpen: true, title: 'Error al Renombrar', message: result.error });
      window.api.focusWindow();
    }
  };

  const handleRefreshTree = async () => {
    if (!vaultRootPath) return;
    const result = await window.api.refreshTree(vaultRootPath);
    if (result.success) {
      setFileTree(result.tree);
    } else {
      setAlertModalState({
      isOpen: true,
      title: 'Error de Sincronización',
      message: 'Hubo un error al intentar refrescar el explorador de archivos.'
    });
      window.api.focusWindow();
    }
  };

  const handleDropItem = async (sourcePath: string, destinationFolderPath: string) => {
    if (sourcePath === destinationFolderPath || destinationFolderPath.startsWith(sourcePath + path.sep)) {
      setAlertModalState({
      isOpen: true,
      title: 'Error de Sincronización',
      message: 'No se puede mover una carpeta dentro de si misma.'
    });
      window.api.focusWindow();
      return;
    }

    const result = await window.api.moveItem(sourcePath, destinationFolderPath);
    if (result.success) {
      handleRefreshTree();
    } else if (result.error) {
      setAlertModalState({ isOpen: true, title: 'Error al Mover', message: result.error });
      window.api.focusWindow();
    }
  };

  const handleCreateCanvasRequest = () => {
    let parentPath = vaultRootPath;
    if (activePath) {
      const activeNode = findNode(fileTree, activePath);
      if (activeNode) {
        parentPath = activeNode.type === 'folder' ? activeNode.path : getParentDir(activeNode.path, vaultRootPath);
      }
    }
    setNewCanvasInput({ parentPath });
  };

  const handleNewCanvasSubmit = async (name: string) => {
  if (!newCanvasInput) return;
  const { parentPath } = newCanvasInput;
  setNewCanvasInput(null);
  if (!name || !name.trim()) return;

  const result = await window.api.createCanvas(parentPath, name.trim());
  if (result.success && result.filePath) {
    await refreshFileTree();
    setActivePath(result.filePath);
  } else if (result.error) {
    setAlertModalState({ isOpen: true, title: 'Error al crear el liezo', message: result.error });
    window.api.focusWindow();
  }
}

const handleCreateWhiteboardRequest = () => {
    let parentPath = vaultRootPath;
    if (activePath) {
      const activeNode = findNode(fileTree, activePath);
      if (activeNode) {
        parentPath = activeNode.type === 'folder' ? activeNode.path : getParentDir(activeNode.path, vaultRootPath);
      }
    }
    setNewWhiteboardInput({ parentPath });
  };

  const handleNewWhiteboardSubmit = async (name: string) => {
    if (!newWhiteboardInput) return;
    const { parentPath } = newWhiteboardInput;
    setNewWhiteboardInput(null);

    if (!name || !name.trim()) return;

    const result = await window.api.createWhiteboard(parentPath, name.trim());
    if (result.success && result.filePath) {
      await refreshFileTree();
      setActivePath(result.filePath);
    } else if (result.error) {
      setAlertModalState({ isOpen: true, title: 'Error al crear el Whiteboard', message: result.error });
      window.api.focusWindow();
    }
  };

  return (
    <main className="bg-zinc-900 text-white h-screen flex relative">
      {vaultRootPath ? (
        <>
          <aside 
            className={`bg-zinc-800 flex flex-col border-r border-zinc-700 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-64 p-4' : 'w-0 p-0 overflow-hidden'}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const sourcePath = e.dataTransfer.getData('text/plain');
              if (sourcePath) {
                handleDropItem(sourcePath, vaultRootPath);
              }
            }}
          >
            <button onClick={handleOpenVault} className="bg-indigo-600 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded w-full mb-4">
              Abrir Otra Bóveda
            </button>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-lg">Explorador</h2>
              <div className="flex items-center gap-2 text-zinc-400">
                <button onClick={() => setIsSearchOpen(true)} disabled={!vaultRootPath} className="p-1 hover:text-white rounded disabled:opacity-50" title="Buscar"><Search size={16} /></button>
                <button onClick={refreshFileTree} disabled={!vaultRootPath} className="p-1 hover:text-white rounded disabled:opacity-50" title="Refrescar"><RefreshCw size={16} /></button>

                <Menu as="div" className="relative">
                  <Menu.Button disabled={!vaultRootPath} className="p-1 hover:text-white rounded disabled:opacity-50" title="Crear nuevo">
                    <Plus size={16} />
                  </Menu.Button>
                  <Transition as={Fragment} enter="transition ease-out duration-100" enterFrom="transform opacity-0 scale-95" enterTo="transform opacity-100 scale-100" leave="transition ease-in duration-75" leaveFrom="transform opacity-100 scale-100" leaveTo="transform opacity-0 scale-95">
                    <Menu.Items className="absolute right-0 mt-2 w-48 origin-top-right divide-y divide-zinc-700 rounded-md bg-zinc-800 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                      <div className="px-1 py-1">
                        <Menu.Item>
                          <button onClick={handleCreateNoteRequest} className="group flex w-full items-center rounded-md px-2 py-2 text-sm text-zinc-300 data-[active]:bg-indigo-600 data-[active]:text-white">
                            <File className="mr-2 h-4 w-4" />
                            Nueva Nota
                          </button>
                        </Menu.Item>
                        <Menu.Item>
                          <button onClick={handleCreateFolderRequest} className="group flex w-full items-center rounded-md px-2 py-2 text-sm text-zinc-300 data-[active]:bg-indigo-600 data-[active]:text-white">
                            <Folder className="mr-2 h-4 w-4" />
                            Nueva Carpeta
                          </button>
                        </Menu.Item>
                      </div>
                      <div className="px-1 py-1">
                        <Menu.Item>
                          <button onClick={handleCreateCanvasRequest} className="group flex w-full items-center rounded-md px-2 py-2 text-sm text-zinc-300 data-[active]:bg-indigo-600 data-[active]:text-white">
                            <Projector className="mr-2 h-4 w-4" />
                            Nuevo Lienzo
                          </button>
                        </Menu.Item>
                        <Menu.Item>
                          <button onClick={handleCreateWhiteboardRequest} className="group flex w-full items-center rounded-md px-2 py-2 text-sm text-zinc-300 data-[active]:bg-indigo-600 data-[active]:text-white">
                            <ClipboardEdit className="mr-2 h-4 w-4" />
                            Nuevo Whiteboard
                          </button>
                        </Menu.Item>
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>

                <button onClick={handleDeleteItem} disabled={!activePath || !findNode(fileTree, activePath)} className="p-1 hover:text-red-400 rounded disabled:opacity-50 disabled:hover:text-zinc-400" title="Eliminar"><Trash2 size={16} /></button>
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
                  newCanvasInput={newCanvasInput}
                  onNewCanvasSubmit={handleNewCanvasSubmit}
                  onNewCanvasCancel={() => setNewCanvasInput(null)}
                  newWhiteboardInput={newWhiteboardInput}
                  onNewWhiteboardSubmit={handleNewWhiteboardSubmit}
                  onNewWhiteboardCancel={() => setNewWhiteboardInput(null)}
                />
              ))}
              {newNoteInput && newNoteInput.parentPath === vaultRootPath && (
                <div className="p-1 ml-4"><InputWithFocus placeholder="Nueva nota..." onNewItemSubmit={handleNewNoteSubmit} onNewItemCancel={() => setNewNoteInput(null)} /></div>
              )}
              {newFolderInput && newFolderInput.parentPath === vaultRootPath && (
                <div className="p-1 ml-4"><InputWithFocus placeholder="Nueva carpeta..." onNewItemSubmit={handleNewFolderSubmit} onNewItemCancel={() => setNewFolderInput(null)} /></div>
              )}
              {newCanvasInput && newCanvasInput.parentPath === vaultRootPath && (
                <div className="p-1 ml-4"><InputWithFocus placeholder="Nuevo lienzo..." onNewItemSubmit={handleNewCanvasSubmit} onNewItemCancel={() => setNewCanvasInput(null)} /></div>
              )}
              {newWhiteboardInput && newWhiteboardInput.parentPath === vaultRootPath && (
                <div className="p-1 ml-4"><InputWithFocus placeholder="Nuevo whiteboard..." onNewItemSubmit={handleNewWhiteboardSubmit} onNewItemCancel={() => setNewWhiteboardInput(null)} /></div>
              )}
            </div>
          </aside>

          <section className="flex-1 flex flex-col min-w-0 relative"> 

            
            
            {openTabs.length > 0 && (
              <TabBar 
                tabs={openTabs} 
                activeTabPath={activePath} 
                onTabClick={handleTabClick} 
                onTabClose={handleTabClose} 
              />
            )}
            
            <div className="flex-1 relative flex flex-col overflow-hidden">
              {activePath ? (
                <>
                  {activePath.endsWith('.md') && editor && (
                    <>
                      <EditorToolbar editor={editor} />
                      <div className="flex-1 overflow-y-auto">
                        <Editor editor={editor} />
                      </div>
                      <StatusBar wordCount={stats.words} charCount={stats.characters} filePath={activePath} />
                    </>
                  )}

                  {activePath.endsWith('.canvas') && (
                    <CanvasView filePath={activePath} vaultPath={vaultRootPath} />
                  )}

                  {activePath.endsWith('.whiteboard') && (
                    <WhiteboardView filePath={activePath} />
                  )}
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500">
                  Selecciona o crea un archivo para comenzar...
                </div>
              )}
            </div>
          </section>
        </>
      ) : (
        <WelcomeScreen
          recentVaults={recentVaults}
          onOpenVault={handleOpenVault}
          onOpenRecent={handleOpenRecentVault}
        />
      )}

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        results={searchResults}
        onResultClick={handleSearchResultClick}
      />
      <ConfirmationModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        onConfirm={modalState.onConfirm}
        title={modalState.title}
        message={modalState.message}
      />
      <AlertModal
        isOpen={alertModalState.isOpen}
        onClose={closeAlertModal}
        title={alertModalState.title}
        message={alertModalState.message}
      />
      {vaultRootPath && (
        <button
          onClick={toggleSidebar}
          className={`absolute top-1/2 -translate-y-1/2 z-20 -translate-x-1/2 p-1.5 bg-slate-800 border border-slate-700 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-all duration-300 ease-in-out ${
            isSidebarOpen ? 'left-64' : 'left-0'
          }`}
          title={isSidebarOpen ? 'Ocultar explorador' : 'Mostrar explorador'}
        >
          {/* El icono ahora rota para una mejor indicación visual */}
          <ChevronLeft size={20} className={`transition-transform duration-300 ${isSidebarOpen ? '' : 'rotate-180'}`} />
        </button>
      )}
    </main>
  );
}
export default App;