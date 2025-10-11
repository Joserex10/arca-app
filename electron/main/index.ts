import { app, BrowserWindow, shell, ipcMain, dialog } from 'electron'
import { release } from 'node:os'
import path, { join, basename, dirname, extname } from 'node:path' 
import { readFileSync, readdirSync, writeFileSync, unlinkSync, statSync, existsSync, renameSync, mkdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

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
    const fullPath = join(dirPath, entry)
    const stats = statSync(fullPath)
    
    if (stats.isDirectory()) {
      tree.push({
        name: entry,
        path: fullPath,
        type: 'folder',
        children: readDirectoryRecursively(fullPath)
      })
    } else if (entry.endsWith('.md')) {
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

async function createWindow() {
  const win = new BrowserWindow({
    title: 'Arca',
    icon: join(process.env.PUBLIC!, 'favicon.ico'),
    width: 1200,
    height: 800,
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  ipcMain.on('focus-window', () => {
  win.blur();
  win.focus();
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

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})