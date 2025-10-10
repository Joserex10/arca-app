// --- CONTENIDO COMPLETO Y CORREGIDO PARA electron/preload.ts ---

import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  openFolderDialog: () => ipcRenderer.invoke('open-folder-dialog'),

  readFile: (pathOrVault: string, fileName: string) =>
    ipcRenderer.invoke('read-file', pathOrVault, fileName),

  saveFile: (pathOrVault: string, fileName: string, content: string) =>
    ipcRenderer.invoke('save-file', pathOrVault, fileName, content),
    
  // ¡ESTA ES LA VERSIÓN CORRECTA QUE ACEPTA DOS ARGUMENTOS!
  createNote: (parentPath: string, noteName: string) => {
    // ESPÍA #3
    console.log('[Preload] Enviando "create-note" con:', { parentPath, noteName });
    return ipcRenderer.invoke('create-note', parentPath, noteName);
  },

   deleteItem: (filePath: string) => ipcRenderer.invoke('delete-item', filePath),

   createFolder: (parentPath: string, folderName: string) => ipcRenderer.invoke('create-folder', parentPath, folderName),
  
   renameItem: (oldPath: string, newName: string) => ipcRenderer.invoke('rename-item', oldPath, newName),
   refreshTree: (vaultPath: string) => ipcRenderer.invoke('refresh-tree', vaultPath),
   focusWindow: () => ipcRenderer.send('focus-window'),
})