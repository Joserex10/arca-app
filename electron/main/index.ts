// --- INICIO DE electron/main.ts CORREGIDO ---

import { app, BrowserWindow, shell, ipcMain, dialog } from 'electron'
import { release } from 'node:os'
import path, { join, basename, dirname, extname } from 'node:path' 
import { readFileSync, readdirSync, writeFileSync, unlinkSync, statSync, existsSync, renameSync, mkdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'



// --- NUEVO BLOQUE PARA COMPATIBILIDAD CON ES MODULES ---
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
// --- FIN DEL NUEVO BLOQUE ---


// Desactivar aceleración por hardware para prevenir bugs gráficos
app.disableHardwareAcceleration()

if (release().startsWith('6.1')) app.disableHardwareAcceleration()

process.env.DIST_ELECTRON = join(__dirname, '..')
process.env.DIST = join(process.env.DIST_ELECTRON, '../dist')
// ... el resto del archivo sigue igual ...
process.env.PUBLIC = process.env.VITE_DEV_SERVER_URL
  ? join(process.env.DIST_ELECTRON, '../public')
  : process.env.DIST

const preload = join(__dirname, '../preload/index.mjs') // Ruta corregida a .mjs
const url = process.env.VITE_DEV_SERVER_URL
const indexHtml = join(process.env.DIST, 'index.html')

// --- MANEJADORES IPC (El Cerebro) ---

// Función para leer un directorio de forma recursiva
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
        children: readDirectoryRecursively(fullPath) // ¡La recursión!
      })
    } else if (entry.endsWith('.md')) { // Solo incluimos archivos .md
      tree.push({
        name: entry,
        path: fullPath,
        type: 'file',
      })
    }
  }
  return tree
}

// --- EN electron/main.ts ---

ipcMain.handle('rename-item', (_event, oldPath, newName) => {
  try {
    const parentDir = dirname(oldPath);
    const oldExtension = extname(oldPath); // Obtenemos la extensión original (.md, o "" si es una carpeta)
    
    // Construimos la nueva ruta. Si el nuevo nombre ya tiene extensión, la usamos.
    // Si no la tiene, le añadimos la extensión original. Esto maneja bien tanto archivos como carpetas.
    const newPath = join(parentDir, newName.endsWith(oldExtension) || oldExtension === '' ? newName : `${newName}${oldExtension}`);

    // Validación CRÍTICA: ¿Ya existe algo con el nuevo nombre?
    if (existsSync(newPath)) {
      return { success: false, error: 'Ya existe un archivo o carpeta con ese nombre.' };
    }

    renameSync(oldPath, newPath);
    return { success: true, newPath: newPath }; // Devolvemos la nueva ruta para actualizar el estado en el frontend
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
      // ¡AÑADE LA PROPIEDAD 'path' AQUÍ!
      return { name: basename(folderPath), path: folderPath, tree: fileTree }
    } catch (err) {
      console.error('Error leyendo directorio:', err)
      return { name: '', path: '', tree: [] }
    }
  }
  return { name: '', path: '', tree: [] }
})

ipcMain.handle('read-file', (_event, vaultPath, fileName) => {
  const filePath = fileName ? join(vaultPath, fileName) : vaultPath; // <-- CORRECTO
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

// --- EN electron/main.ts ---

// --- EN electron/main.ts ---

ipcMain.handle('create-note', (_event, parentPath, noteName) => {
  console.log('[Main] Recibido "create-note":', { parentPath, noteName });


  try {
    // Limpiamos el nombre de cualquier extensión previa y añadimos .md
    let cleanName = noteName.endsWith('.md') ? noteName : `${noteName}.md`;
    
    const fullPath = join(parentPath, cleanName);

    if (existsSync(fullPath)) {
      return { success: false, error: 'Un archivo con ese nombre ya existe en esta carpeta.' };
    }

    writeFileSync(fullPath, `# ${noteName}\n\n`); // Escribimos el título inicial
    return { success: true, filePath: fullPath };
  } catch (err) {
  console.error('Error creando la nota:', err);
  // COMPROBACIÓN DE TIPO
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
    // rmSync es más moderno y potente. { recursive: true } borra carpetas y su contenido.
    // { force: true } evita errores si el archivo ya no existe.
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

// --- CÓDIGO DE LA VENTANA ---

async function createWindow() {
  const win = new BrowserWindow({
    title: 'Arca',
    icon: join(process.env.PUBLIC!, 'favicon.ico'),
    width: 1200,
    height: 800,
    webPreferences: {
      preload,
      contextIsolation: true, // ¡Correcto!
      nodeIntegration: false,  // ¡Correcto!
    },
  })

  ipcMain.on('focus-window', () => {
  // Esta es una técnica más agresiva para recuperar el foco.
  // Al cambiar el estado "AlwaysOnTop", forzamos al gestor de ventanas del SO
  // a re-evaluar nuestra ventana. Esto resuelve bugs de foco persistentes
  // después de que se cierran diálogos nativos (alert, confirm).
  win.blur();
  win.focus();
});

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(url!)
    // win.webContents.openDevTools() // Descomenta esta línea si quieres que se abra siempre la consola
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