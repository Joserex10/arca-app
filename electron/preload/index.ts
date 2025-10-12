import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  openFolderDialog: () => ipcRenderer.invoke('open-folder-dialog'),

  readFile: (pathOrVault: string, fileName: string) =>
    ipcRenderer.invoke('read-file', pathOrVault, fileName),

  saveFile: (pathOrVault: string, fileName: string, content: string) =>
    ipcRenderer.invoke('save-file', pathOrVault, fileName, content),
    
  createNote: (parentPath: string, noteName: string) => {
    console.log('[Preload] Enviando "create-note" con:', { parentPath, noteName });
    return ipcRenderer.invoke('create-note', parentPath, noteName);
  },

  createCanvas: (parentPath: string, canvasName: string) => 
    ipcRenderer.invoke('create-canvas', parentPath, canvasName),
    
  saveImageAsset: (vaultPath: string, imageData: string) => 
    ipcRenderer.invoke('save-image-asset', vaultPath, imageData),

  createWhiteboard: (parentPath: string, whiteboardName: string) => 
    ipcRenderer.invoke('create-whiteboard', parentPath, whiteboardName),

   deleteItem: (filePath: string) => ipcRenderer.invoke('delete-item', filePath),
   createFolder: (parentPath: string, folderName: string) => ipcRenderer.invoke('create-folder', parentPath, folderName),
   renameItem: (oldPath: string, newName: string) => ipcRenderer.invoke('rename-item', oldPath, newName),
   moveItem: (sourcePath: string, destinationFolderPath: string) => ipcRenderer.invoke('move-item', sourcePath, destinationFolderPath),
   refreshTree: (vaultPath: string) => ipcRenderer.invoke('refresh-tree', vaultPath),
   focusWindow: () => ipcRenderer.send('focus-window'),
   searchVault: (vaultPath: string, searchTerm: string) => 
    ipcRenderer.invoke('search-vault', vaultPath, searchTerm),
   getAssetUrl: (vaultPath: string, relativePath: string) => 
  ipcRenderer.invoke('get-asset-url', vaultPath, relativePath),
   getRecentVaults: () => ipcRenderer.invoke('get-recent-vaults'),
   openRecentVault: (path: string) => ipcRenderer.invoke('open-recent-vault', path),
})