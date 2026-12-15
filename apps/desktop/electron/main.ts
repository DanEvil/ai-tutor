import { app, BrowserWindow, ipcMain, shell, Menu, Tray, nativeImage, protocol, session } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import { autoUpdater } from 'electron-updater'
import { setupUpdater } from './updater'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

const PRELOAD_PATH = join(__dirname, '../preload.js')
const ICON_PATH = join(__dirname, '../../resources/icon.png')
const ICON_TRAY_PATH = join(__dirname, '../../resources/icon-tray.png')

// Disable GPU acceleration for better compatibility
app.disableHardwareAcceleration()

// Set app name for notifications
app.setName('AI Репетитор')

// Register custom protocol for deep links
protocol.registerSchemesAsPrivileged([
  { scheme: 'aitutor', privileges: { secure: true, standard: true, supportFetchAPI: true } },
])

async function createWindow(): Promise<BrowserWindow> {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    title: 'AI Репетитор',
    icon: ICON_PATH,
    webPreferences: {
      preload: PRELOAD_PATH,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      experimentalFeatures: false,
    },
  })

  // Load the app
  if (is.dev) {
    // Development: load from dev server
    mainWindow.loadURL('http://localhost:3000')
    // Open DevTools in development
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    // Production: load from standalone Next.js build
    protocol.registerFileProtocol('app', (request, callback) => {
      const url = request.url.replace('app://', '')
      callback({ path: join(__dirname, '../../apps/web/.next/standalone', url) })
    })
    mainWindow.loadURL('app://./index.html')
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
    if (is.dev) {
      mainWindow?.focus()
    }
  })

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Prevent navigation to external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:') || url.startsWith('http:')) {
      shell.openExternal(url)
      return { action: 'deny' }
    }
    return { action: 'allow' }
  })

  // Handle protocol navigation
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('aitutor://')) {
      event.preventDefault()
      handleDeepLink(url)
    }
  })

  return mainWindow
}

function createTray(): void {
  const trayIcon = nativeImage.createFromPath(ICON_TRAY_PATH).resize({ width: 16, height: 16 })
  tray = new Tray(trayIcon)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Показать',
      click: () => {
        mainWindow?.show()
        mainWindow?.focus()
      },
    },
    {
      label: 'Скрыть',
      click: () => {
        mainWindow?.hide()
      },
    },
    { type: 'separator' },
    {
      label: 'Выход',
      click: () => {
        app.quit()
      },
    },
  ])

  tray.setToolTip('AI Репетитор')
  tray.setContextMenu(contextMenu)

  tray.on('double-click', () => {
    mainWindow?.show()
    mainWindow?.focus()
  })
}

function createAppMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'AI Репетитор',
      submenu: [
        { role: 'about', label: 'О программе' },
        { type: 'separator' },
        { role: 'services', label: 'Службы' },
        { type: 'separator' },
        { role: 'hide', label: 'Скрыть' },
        { role: 'hideOthers', label: 'Скрыть остальные' },
        { role: 'unhide', label: 'Показать все' },
        { type: 'separator' },
        { role: 'quit', label: 'Выход' },
      ],
    },
    {
      label: 'Правка',
      submenu: [
        { role: 'undo', label: 'Отменить' },
        { role: 'redo', label: 'Повторить' },
        { type: 'separator' },
        { role: 'cut', label: 'Вырезать' },
        { role: 'copy', label: 'Копировать' },
        { role: 'paste', label: 'Вставить' },
        { role: 'selectAll', label: 'Выделить всё' },
      ],
    },
    {
      label: 'Вид',
      submenu: [
        { role: 'reload', label: 'Перезагрузить' },
        { role: 'forceReload', label: 'Принудительная перезагрузка' },
        { role: 'toggleDevTools', label: 'Инструменты разработчика' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Сбросить зум' },
        { role: 'zoomIn', label: 'Увеличить' },
        { role: 'zoomOut', label: 'Уменьшить' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Полноэкранный режим' },
      ],
    },
    {
      label: 'Окно',
      submenu: [
        { role: 'minimize', label: 'Свернуть' },
        { role: 'close', label: 'Закрыть' },
      ],
    },
    {
      label: 'Справка',
      submenu: [
        {
          label: 'Сайт проекта',
          click: () => shell.openExternal('https://aitutor.ru'),
        },
        {
          label: 'Сообщить о проблеме',
          click: () => shell.openExternal('https://github.com/DanEvil/AI-Tutor/issues'),
        },
        { type: 'separator' },
        {
          label: 'Проверить обновления',
          click: () => autoUpdater.checkForUpdatesAndNotify(),
        },
      ],
    },
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

function handleDeepLink(url: string): void {
  // aitutor://lesson/math/5/fractions -> /lesson/math/5/fractions
  const path = url.replace('aitutor://', '')

  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    if (!mainWindow.isVisible()) mainWindow.show()
    mainWindow.focus()

    if (is.dev) {
      mainWindow.loadURL(`http://localhost:3000${path}`)
    } else {
      mainWindow.loadURL(`app://.${path}`)
    }
  }
}

function setupIpcHandlers(): void {
  // Handle deep links from renderer
  ipcMain.handle('deep-link', (_event, url: string) => {
    handleDeepLink(url)
  })

  // Get app version
  ipcMain.handle('app:get-version', () => {
    return app.getVersion()
  })

  // Check for updates
  ipcMain.handle('app:check-updates', async () => {
    return autoUpdater.checkForUpdates()
  })

  // Quit and install update
  ipcMain.handle('app:quit-and-install', () => {
    autoUpdater.quitAndInstall()
  })

  // Window controls
  ipcMain.handle('window:minimize', () => {
    mainWindow?.minimize()
  })

  ipcMain.handle('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })

  ipcMain.handle('window:close', () => {
    mainWindow?.close()
  })

  ipcMain.handle('window:is-maximized', () => {
    return mainWindow?.isMaximized() ?? false
  })

  // Open external URL
  ipcMain.handle('shell:open-external', async (_event, url: string) => {
    await shell.openExternal(url)
  })

  // Show item in folder
  ipcMain.handle('shell:show-item-in-folder', async (_event, path: string) => {
    await shell.showItemInFolder(path)
  })
}

// App event handlers
app.whenReady().then(async () => {
  // Setup protocol for production
  if (!is.dev) {
    protocol.registerFileProtocol('app', (request, callback) => {
      const url = request.url.replace('app://', '')
      callback({ path: join(__dirname, '../../apps/web/.next/standalone', url) })
    })
  }

  // Setup auto-updater
  setupUpdater()

  // Create main window
  await createWindow()

  // Create tray
  createTray()

  // Create app menu
  createAppMenu()

  // Setup IPC handlers
  setupIpcHandlers()

  // Handle macOS activation
  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow()
    }
  })

  // Register protocol handler for deep links
  if (process.defaultApp) {
    if (process.argv.length >= 2) {
      app.setAsDefaultProtocolClient('aitutor', process.execPath, [process.argv[1]])
    }
  } else {
    app.setAsDefaultProtocolClient('aitutor')
  }
})

app.on('window-all-closed', () => {
  // On macOS, keep app running even when all windows are closed
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  // Clean up tray
  tray?.destroy()
})

app.on('open-url', (event, url) => {
  // Handle deep links on macOS
  event.preventDefault()
  handleDeepLink(url)
})

// Handle second instance (Windows/Linux)
const gotTheLock = app.requestSingleInstanceLock()
if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', (_event, commandLine) => {
    // Someone tried to run a second instance, focus our window instead
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()

      // Handle deep link from command line
      const url = commandLine.find((arg) => arg.startsWith('aitutor://'))
      if (url) {
        handleDeepLink(url)
      }
    }
  })
}

// Security: Prevent new window creation
app.on('web-contents-created', (_event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:') || url.startsWith('http:')) {
      shell.openExternal(url)
      return { action: 'deny' }
    }
    return { action: 'allow' }
  })

  // Disable navigation to external sites
  contents.on('will-navigate', (event, url) => {
    if (url.startsWith('aitutor://')) {
      event.preventDefault()
      handleDeepLink(url)
    }
  })
})

// Export for testing
export { createWindow, handleDeepLink, mainWindow }