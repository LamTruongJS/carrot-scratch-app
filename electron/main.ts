import { app, BrowserWindow, shell, ipcMain, Menu } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Set Chromium flags early
const isDevFlag = Boolean(process.env.VITE_DEV_SERVER_URL)
app.commandLine.appendSwitch('allow-file-access-from-files')
if (isDevFlag) {
  app.commandLine.appendSwitch('disable-web-security')
}

// Lazily resolve DataPathResolver at runtime to avoid build-time TS import errors
function getDataPathResolver(): any {
  const candidates = [
    // When packaged: dist structure lives one level up from dist-electron/main
    path.join(__dirname, '../../dist/utils/DataPathResolver.js'),
    // When running from project root without package
    path.join(process.cwd(), 'dist/utils/DataPathResolver.js'),
    // Dev fallback (ts directly)
    path.join(process.cwd(), 'src/utils/DataPathResolver.ts'),
  ]
  for (const candidate of candidates) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const mod = require(candidate)
      return mod?.default || mod?.DataPathResolver
    } catch {
      // try next
    }
  }
  return null
}

// Resolve preferred external data directory
// Rule: Only load from DATA_DIR if set, or from a 'data' folder next to the executable.
// Do NOT load from 'resources/app' or internal resources.
function resolveBaseDataPathFallback(): string {
  const envDir = process.env.DATA_DIR
  if (envDir && fs.existsSync(envDir)) return envDir

  // When packaged, prefer directory next to the executable
  try {
    const execDir = path.dirname(process.execPath)
    const exeData = path.join(execDir, 'data')
    if (fs.existsSync(exeData)) return exeData
  } catch { /* ignore */ }

  // Dev fallback: project root data for local testing
  const projectRoot = path.join(__dirname, '../..')
  const projectData = path.join(projectRoot, 'data')
  if (fs.existsSync(projectData)) return projectData

  // cwd/data as another dev fallback
  const cwdData = path.join(process.cwd(), 'data')
  if (fs.existsSync(cwdData)) return cwdData

  // If nothing found, return a candidate next to executable (may not exist)
  try {
    const execDir = path.dirname(process.execPath)
    return path.join(execDir, 'data')
  } catch {
    return projectData
  }
}

function resolveAssetPath(type: 'images' | 'videos' | 'sounds', filename: string): string {
  // Always use our preferred external data directory policy
  const base = resolveBaseDataPathFallback()
  const sub = { images: 'images', videos: 'videos', sounds: 'sounds' }[type] || type
  return path.join(base, sub, filename)
}

function checkDataFolderExists(): { exists: boolean; path: string } {
  try {
    const Resolver = getDataPathResolver()
    let base: string
    if (Resolver) {
      const resolver = Resolver.getInstance()
      try {
        resolver.initialize()
      } catch {
        // ignore
      }
      base = resolver.getBasePath()
    } else {
      base = resolveBaseDataPathFallback()
    }
    const exists = fs.existsSync(base)
    if (!exists) {
      console.warn(`[Data Folder Missing] Expected data folder not found at: ${base}`)
    }
    return { exists, path: base }
  } catch (err) {
    const fallback = resolveBaseDataPathFallback()
    const exists = fs.existsSync(fallback)
    if (!exists) {
      console.warn(`[Data Folder Missing] Expected data folder not found at: ${fallback}`)
    }
    return { exists, path: fallback }
  }
}

function checkAssetExists(type: 'images' | 'videos' | 'sounds', filename: string): { exists: boolean; path: string } {
  const fullPath = resolveAssetPath(type, filename)
  const exists = fs.existsSync(fullPath)
  if (!exists) {
    console.warn(`[Asset Missing] ${type}/${filename} not found at: ${fullPath}`)
  }
  return { exists, path: fullPath }
}

// The built directory structure
//
// ├─┬ dist-electron
// │ ├─┬ main
// │ │ └── index.js    > Electron-Main
// │ └─┬ preload
// │   └── index.js    > Preload-Scripts
// ├─┬ dist
// │ └── index.html    > Electron-Renderer
//
process.env.ROOT = path.join(__dirname, '../..')
process.env.DIST = path.join(process.env.ROOT, 'dist')
process.env.VITE_PUBLIC = process.env.VITE_DEV_SERVER_URL
  ? path.join(process.env.ROOT, 'public')
  : process.env.DIST

// Disable GPU Acceleration for Windows 7
if (process.platform === 'win32') app.disableHardwareAcceleration()

// Set application name for Windows 10+ notifications
if (process.platform === 'win32') app.setAppUserModelId(app.getName())

if (!app.requestSingleInstanceLock()) {
  app.quit()
  process.exit(0)
}

// Install "Vue.js devtools"
if (process.env.NODE_ENV === 'development') {
  app.whenReady().then(() => import('electron-devtools-installer')).then(module => {
    const { default: installExtension, REACT_DEVELOPER_TOOLS } = module
    installExtension(REACT_DEVELOPER_TOOLS)
      .then((name) => console.log(`Added Extension: ${name}`))
      .catch((err) => console.log('An error occurred: ', err))
  }).catch(err => {
    console.log('DevTools extensions installation failed:', err)
  })
}

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL)

let win: BrowserWindow | null = null
let previousMenu: Electron.Menu | null = null
// Here, you can also use other preload
const preload = path.join(__dirname, '../preload/index.cjs')
const indexHtml = path.join(process.env.DIST, 'index.html')

async function createWindow() {
  win = new BrowserWindow({
    title: 'Lập Trình Trực Quan',
    icon: path.join(process.env.VITE_PUBLIC || '', 'favicon.ico'),
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: {
      preload,
      // Warning: Enabling nodeIntegration and without sandboxing is not recommended in production
      // Consider using contextBridge.exposeInMainWorld
      // Read more on https://www.electronjs.org/docs/latest/tutorial/security
      nodeIntegration: false,
      contextIsolation: true,
      // In dev, allow loading file:// assets from http dev server origin
      webSecurity: isDev ? false : true,
      allowRunningInsecureContent: isDev ? true : false,
    },
  })

  // Completely remove menu before load, keep hidden until renderer notifies ready
  previousMenu = Menu.getApplicationMenu()
  Menu.setApplicationMenu(null)
  win.setMenuBarVisibility(false)

  if (isDev) { // electron-vite-vue#298
    win.loadURL(process.env.VITE_DEV_SERVER_URL as string)
    // Open devTools in development
    win.webContents.openDevTools()
  } else {
    win.loadFile(indexHtml)
  }

  // Restore menu only when renderer signals it's ready (loader removed)
  ipcMain.on('renderer-ready', () => {
    if (!win) return
    if (previousMenu) Menu.setApplicationMenu(previousMenu)
    win.setAutoHideMenuBar(false)
    win.setMenuBarVisibility(true)
  })

  // Make all links open with the browser, not with the application
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:')) shell.openExternal(url)
    return { action: 'deny' }
  })

  // Apply electron-updater
  // update(win)
}

app.whenReady().then(() => {
  // Initialize external data resolver if available
  try {
    const Resolver = getDataPathResolver()
    if (Resolver) {
      const resolver = Resolver.getInstance()
      resolver.initialize()
    }
  } catch (e) {
    console.error('Failed to initialize DataPathResolver', e)
  }

  // IPC: get-data-path
  ipcMain.handle('get-data-path', (_event) => {
    try {
      const Resolver = getDataPathResolver()
      if (Resolver) {
        const resolver = Resolver.getInstance()
        const base = resolver.getBasePath()
        return { success: true, path: base }
      }
      const base = resolveBaseDataPathFallback()
      return { success: true, path: base }
    } catch (err: any) {
      return { success: false, error: err?.message || 'Unknown error' }
    }
  })

  // IPC: get-asset-path
  ipcMain.handle('get-asset-path', (_event, args: { type: 'images' | 'videos' | 'sounds', filename: string }) => {
    try {
      const full = resolveAssetPath(args.type, args.filename)
      console.log(`[Asset Path] Resolved ${args.type}/${args.filename} -> ${full}`)
      return { success: true, path: full }
    } catch (err: any) {
      console.error(`[Asset Path] Failed to resolve ${args.type}/${args.filename}:`, err)
      return { success: false, error: err?.message || 'Unknown error' }
    }
  })

  // IPC: check-data-folder-exists
  ipcMain.handle('check-data-folder-exists', () => {
    try {
      const { exists, path } = checkDataFolderExists()
      return { success: true, exists, path }
    } catch (err: any) {
      console.error('[Data Folder Exists] Error checking data folder:', err)
      return { success: false, error: err?.message || 'Unknown error' }
    }
  })

  // IPC: check-asset-exists
  ipcMain.handle('check-asset-exists', (_event, args: { type: 'images' | 'videos' | 'sounds', filename: string }) => {
    try {
      const { exists, path: full } = checkAssetExists(args.type, args.filename)
      return { success: true, exists, path: full }
    } catch (err: any) {
      console.error(`[Asset Exists] Error checking ${args.type}/${args.filename}:`, err)
      return { success: false, error: err?.message || 'Unknown error' }
    }
  })

  return createWindow()
})

app.on('window-all-closed', () => {
  win = null
  if (process.platform !== 'darwin') app.quit()
})

app.on('second-instance', () => {
  if (win) {
    // Focus on the main window if the user tried to open another
    if (win.isMinimized()) win.restore()
    win.focus()
  }
})

app.on('activate', () => {
  const allWindows = BrowserWindow.getAllWindows()
  if (allWindows.length) {
    allWindows[0].focus()
  } else {
    createWindow()
  }
})

// New window example arg: new windows url
ipcMain.handle('open-win', (_, arg) => {
  const childWindow = new BrowserWindow({
    webPreferences: {
      preload,
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: isDev ? false : true,
      allowRunningInsecureContent: isDev ? true : false,
    },
  })

  if (isDev) {
    childWindow.loadURL(`${process.env.VITE_DEV_SERVER_URL}#${arg}`)
  } else {
    childWindow.loadFile(indexHtml, { hash: arg })
  }
}) 