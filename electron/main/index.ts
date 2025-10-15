import { app, BrowserWindow, shell, ipcMain, dialog, protocol } from 'electron'
import { release } from 'node:os'
import path, { join, basename, dirname, extname } from 'node:path' 
import fs, { readFileSync, readdirSync, writeFileSync, unlinkSync, statSync, existsSync, renameSync, mkdirSync, rmSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import mime from 'mime-types';
import Store from 'electron-store';
import contextMenu from 'electron-context-menu';

const store = new Store();

const updateRecentVaults = (newPath: string) => {
  const recentVaults = (store.get('recentVaults') as string[]) || [];
  const filteredVaults = recentVaults.filter(p => p !== newPath);
  const updatedVaults = [newPath, ...filteredVaults];
  store.set('recentVaults', updatedVaults.slice(0, 5));
};

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

app.disableHardwareAcceleration()

if (release().startsWith('6.1')) app.disableHardwareAcceleration()

process.env.DIST_ELECTRON = join(__dirname, '..')
process.env.DIST = join(process.env.DIST_ELECTRON, '../dist')
process.env.PUBLIC = process.env.VITE_DEV_SERVER_URL
  ? join(process.env.DIST_ELECTRON, '../public')
  : process.env.DIST

const preload = join(__dirname, '../preload/index.mjs')
const url = process.env.VITE_DEV_SERVER_URL
const indexHtml = join(process.env.DIST, 'index.html')

function readDirectoryRecursively(dirPath: string): any[] {
  const entries = readdirSync(dirPath)
  const tree = []

  for (const entry of entries) {
    if (entry.startsWith('.')) {
      continue;
    }
    const fullPath = join(dirPath, entry)
    const stats = statSync(fullPath)
    
    if (stats.isDirectory()) {
      tree.push({
        name: entry,
        path: fullPath,
        type: 'folder',
        children: readDirectoryRecursively(fullPath)
      })
    } else {
      tree.push({
        name: entry,
        path: fullPath,
        type: 'file',
      })
    }
  }
  return tree
}

ipcMain.handle('move-item', (_event, sourcePath, destinationFolderPath) => {
  try {
    const itemName = basename(sourcePath);
    const newPath = join(destinationFolderPath, itemName);

    if (existsSync(newPath)) {
      return { success: false, error: 'Ya existe un archivo o carpeta con ese nombre en la ubicación de destino.' };
    }

    renameSync(sourcePath, newPath);
    return { success: true };
  } catch (err) {
    console.error('Error moviendo el item:', err);
    if (err instanceof Error) {
      return { success: false, error: err.message };
    }
    return { success: false, error: 'Ocurrió un error desconocido al mover el item.' };
  }
});

ipcMain.handle('rename-item', (_event, oldPath, newName) => {
  try {
    const parentDir = dirname(oldPath);
    const oldExtension = extname(oldPath);
    const newPath = join(parentDir, newName.endsWith(oldExtension) || oldExtension === '' ? newName : `${newName}${oldExtension}`);

    if (existsSync(newPath)) {
      return { success: false, error: 'Ya existe un archivo o carpeta con ese nombre.' };
    }

    renameSync(oldPath, newPath);
    return { success: true, newPath: newPath };
  } catch (err) {
    console.error('Error renombrando el item:', err);
    if (err instanceof Error) {
      return { success: false, error: err.message };
    }
    return { success: false, error: 'Ocurrió un error desconocido al renombrar.' };
  }
});

ipcMain.handle('open-folder-dialog', async () => {
  const result = await dialog.showOpenDialog({ properties: ['openDirectory'] })
  if (!result.canceled && result.filePaths.length > 0) {
    const folderPath = result.filePaths[0]

    updateRecentVaults(folderPath);

    try {
      const fileTree = readDirectoryRecursively(folderPath)
      return { name: basename(folderPath), path: folderPath, tree: fileTree }
    } catch (err) {
      console.error('Error leyendo directorio:', err)
      return { name: '', path: '', tree: [] }
    }
  }
  return { name: '', path: '', tree: [] }
})

ipcMain.handle('read-file', (_event, vaultPath, fileName) => {
  const filePath = fileName ? join(vaultPath, fileName) : vaultPath;
  try {
    const content = readFileSync(filePath, 'utf-8')
    return content
  } catch (err) {
    console.error('Error leyendo archivo:', err)
    return ''
  }
})

ipcMain.handle('get-recent-vaults', () => {
  return (store.get('recentVaults') as string[]) || [];
});

ipcMain.handle('open-recent-vault', (event, vaultPath: string) => {
  if (vaultPath && existsSync(vaultPath)) {
    updateRecentVaults(vaultPath); 
    try {
      const fileTree = readDirectoryRecursively(vaultPath);
      return { name: basename(vaultPath), path: vaultPath, tree: fileTree };
    } catch (err) {
      console.error('Error abriendo bóveda reciente:', err);
      return null;
    }
  }
  return null;
});

ipcMain.handle('save-file', (_event, vaultPath, fileName, content) => {
  const filePath = fileName ? join(vaultPath, fileName) : vaultPath;
  try {
    writeFileSync(filePath, content)
  } catch (err) {
    console.error('Error guardando archivo:', err)
  }
})

ipcMain.handle('create-note', (_event, parentPath, noteName) => {
  console.log('[Main] Recibido "create-note":', { parentPath, noteName });


  try {
    let cleanName = noteName.endsWith('.md') ? noteName : `${noteName}.md`;
    
    const fullPath = join(parentPath, cleanName);

    if (existsSync(fullPath)) {
      return { success: false, error: 'Un archivo con ese nombre ya existe en esta carpeta.' };
    }

    writeFileSync(fullPath, `# ${noteName}\n\n`); 
    return { success: true, filePath: fullPath };
  } catch (err) {
  console.error('Error creando la nota:', err);
  if (err instanceof Error) {
    return { success: false, error: err.message };
  }
  return { success: false, error: 'Ocurrió un error desconocido.' };
}
});

ipcMain.handle('create-folder', (_event, parentPath, folderName) => {
  try {
    const fullPath = join(parentPath, folderName);
    if (existsSync(fullPath)) {
      return { success: false, error: 'Ya existe una carpeta con ese nombre.' };
    }
    mkdirSync(fullPath);
    return { success: true };
  } catch (err) {
    console.error('Error creando la carpeta:', err);
    if (err instanceof Error) {
      return { success: false, error: err.message };
    }
    return { success: false, error: 'Ocurrió un error desconocido.' };
  }
});

ipcMain.handle('delete-item', (_event, itemPath) => {
  try {
    rmSync(itemPath, { recursive: true, force: true });
    return { success: true };
  } catch (err) {
    console.error('Error eliminando el item:', err);
    if (err instanceof Error) {
        return { success: false, error: err.message };
    }
    return { success: false, error: 'Ocurrió un error desconocido.' };
  }
});

ipcMain.handle('refresh-tree', (_event, vaultPath) => {
  try {
    const fileTree = readDirectoryRecursively(vaultPath)
    return { success: true, tree: fileTree }
  } catch (err) {
    console.error('Error refrescando el árbol:', err)
    return { success: false, tree: [] }
  }
})

ipcMain.handle('search-vault', async (_event, vaultPath: string, searchTerm: string) => {
  if (!searchTerm || searchTerm.trim() === '') {
    return [];
  }

  const results: { filePath: string; fileName: string; context?: string }[] = [];
  const lowerCaseSearchTerm = searchTerm.toLowerCase();

  function searchInDirectory(directory: string) {
    const entries = readdirSync(directory, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(directory, entry.name);
      if (entry.isDirectory()) {
        searchInDirectory(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        let content = '';
        try {
          content = readFileSync(fullPath, 'utf-8');
        } catch (err) {
          console.error(`Error leyendo el archivo para búsqueda: ${fullPath}`, err);
          continue; 
        }

        const lowerCaseContent = content.toLowerCase();
        const contentIndex = lowerCaseContent.indexOf(lowerCaseSearchTerm);
        const nameIndex = entry.name.toLowerCase().indexOf(lowerCaseSearchTerm);

        if (contentIndex !== -1 || nameIndex !== -1) {
          let context = '';
          if (contentIndex !== -1) {
            const start = Math.max(0, contentIndex - 20);
            const end = Math.min(content.length, contentIndex + 50);
            context = `...${content.substring(start, end)}...`;
          }

          results.push({
            filePath: fullPath,
            fileName: entry.name,
            context: context,
          });
        }
      }
    }
  }

  try {
    searchInDirectory(vaultPath);
  } catch (err) {
    console.error('Error durante la búsqueda en la bóveda:', err);
    return [];
  }

  return results;
});

ipcMain.handle('create-canvas', (_event, parentPath, canvasName) => {
  try {
    const cleanName = canvasName.endsWith('.canvas') ? canvasName : `${canvasName}.canvas`;
    const fullPath = join(parentPath, cleanName);

    if (existsSync(fullPath)) {
      return { success: false, error: 'Un archivo con ese nombre ya existe en esta carpeta.' };
    }
    
    const initialContent = JSON.stringify({ nodes: [], edges: [], viewport: { x: 0, y: 0, zoom: 1 } }, null, 2);

    writeFileSync(fullPath, initialContent);
    return { success: true, filePath: fullPath };
  } catch (err) {
    console.error('Error creando el lienzo:', err);
    if (err instanceof Error) {
      return { success: false, error: err.message };
    }
    return { success: false, error: 'Ocurrió un error desconocido.' };
  }
});

ipcMain.handle('create-whiteboard', (_event, parentPath, whiteboardName) => {
  try {
    const cleanName = whiteboardName.endsWith('.whiteboard') ? whiteboardName : `${whiteboardName}.whiteboard`;
    const fullPath = join(parentPath, cleanName);

    if (existsSync(fullPath)) {
      return { success: false, error: 'Un archivo con ese nombre ya existe en esta carpeta.' };
    }
    
    writeFileSync(fullPath, '{}');
    return { success: true, filePath: fullPath };
  } catch (err) {
    console.error('Error creando el whiteboard:', err);
    if (err instanceof Error) {
      return { success: false, error: err.message };
    }
    return { success: false, error: 'Ocurrió un error desconocido.' };
  }
});

ipcMain.handle('save-image-asset', async (_event, vaultPath, imageData) => {
  try {
    const assetsPath = join(vaultPath, 'assets');
    if (!existsSync(assetsPath)) {
      mkdirSync(assetsPath);
    }

    const date = new Date();
    const timestamp = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}-${date.getHours().toString().padStart(2, '0')}${date.getMinutes().toString().padStart(2, '0')}${date.getSeconds().toString().padStart(2, '0')}`;
    const fileName = `image-${timestamp}.png`;
    const filePath = join(assetsPath, fileName);
    const imageBuffer = Buffer.from(imageData.replace(/^data:image\/\w+;base64,/, ""), 'base64');
    fs.writeFileSync(filePath, imageBuffer);
    const relativePath = `assets/${fileName}`; 
    return { success: true, path: relativePath };
  } catch (err) {
    console.error('Error guardando la imagen:', err);
    if (err instanceof Error) {
      return { success: false, error: err.message };
    }
    return { success: false, error: 'Ocurrió un error desconocido al guardar la imagen.' };
  }
});

ipcMain.handle('get-asset-url', (_event, vaultPath, relativePath) => {
  try {
    const absolutePath = join(vaultPath, relativePath);
    if (existsSync(absolutePath)) {
      const normalizedPath = absolutePath.replace(/\\/g, '/');
      return `arca-asset://${normalizedPath}`;
    }
    return null;
  } catch (err) {
    console.error('Error obteniendo la URL del activo:', err);
    return null;
  }
});

async function createWindow() {
  const win = new BrowserWindow({
    title: 'Arca',
    icon: join(__dirname, '../../build/icon.ico'),
    width: 1200,
    height: 800,
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  })

  win.setMenu(null);

  ipcMain.on('focus-window', () => {
  win.blur();
  win.focus();
});

contextMenu({
    window: win, // Ahora 'win' sí existe
    showSaveImageAs: true,
    showInspectElement: process.env.VITE_DEV_SERVER_URL ? true : false,
    showSpellCheck: true,
    showSuggestions: true,
    spellCheck: {
      spellCheckLanguages: ['es', 'en-US'], 
      currentLanguage: 'es' 
    }
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(url!)
  } else {
    win.loadFile(indexHtml)
  }

  win.webContents.on('did-finish-load', () => {
    win.webContents.send('main-process-message', new Date().toLocaleString())
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })
}

app.whenReady().then(() => {
  protocol.handle('arca-asset', async (request) => {
    try {
      const url = new URL(request.url);
      const filePath = decodeURIComponent(url.pathname);
      await fs.promises.stat(filePath);
      const mimeType = mime.lookup(filePath) || 'application/octet-stream';
      return new Response(fs.createReadStream(filePath), {
        status: 200,
        headers: { 'Content-Type': mimeType }
      });
    } catch (error) {
      console.error(`Error al manejar arca-asset para ${request.url}:`, error);
      return new Response('File not found', { status: 404 });
    }
  });

  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})