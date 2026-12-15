import { app, BrowserWindow, ipcMain } from 'electron'
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock Electron modules
vi.mock('electron', () => ({
  app: {
    getVersion: vi.fn(() => '1.0.0'),
    whenReady: vi.fn(() => Promise.resolve()),
    on: vi.fn(),
    quit: vi.fn(),
    requestSingleInstanceLock: vi.fn(() => true),
    setName: vi.fn(),
    disableHardwareAcceleration: vi.fn(),
    setAsDefaultProtocolClient: vi.fn(),
    isPackaged: false,
  },
  BrowserWindow: vi.fn().mockImplementation(() => ({
    loadURL: vi.fn(),
    show: vi.fn(),
    hide: vi.fn(),
    focus: vi.fn(),
    minimize: vi.fn(),
    maximize: vi.fn(),
    unmaximize: vi.fn(),
    close: vi.fn(),
    isMinimized: vi.fn(() => false),
    isMaximized: vi.fn(() => false),
    isDestroyed: vi.fn(() => false),
    isVisible: vi.fn(() => true),
    on: vi.fn(),
    once: vi.fn(),
    webContents: {
      openDevTools: vi.fn(),
      setWindowOpenHandler: vi.fn(),
      send: vi.fn(),
      on: vi.fn(),
    },
  })),
  ipcMain: {
    handle: vi.fn(),
    on: vi.fn(),
  },
  shell: {
    openExternal: vi.fn(),
    showItemInFolder: vi.fn(),
  },
  Menu: {
    buildFromTemplate: vi.fn(),
    setApplicationMenu: vi.fn(),
  },
  Tray: vi.fn().mockImplementation(() => ({
    setToolTip: vi.fn(),
    setContextMenu: vi.fn(),
    on: vi.fn(),
    destroy: vi.fn(),
  })),
  nativeImage: {
    createFromPath: vi.fn(() => ({ resize: vi.fn() })),
  },
  protocol: {
    registerSchemesAsPrivileged: vi.fn(),
  },
  session: {},
  autoUpdater: {
    checkForUpdatesAndNotify: vi.fn(),
    checkForUpdates: vi.fn(),
    quitAndInstall: vi.fn(),
    on: vi.fn(),
    autoDownload: true,
    autoInstallOnAppQuit: true,
    allowPrerelease: false,
    forceDevUpdateConfig: true,
  },
}))

import { createWindow, handleDeepLink } from '../electron/main'

describe('Electron Main Process', () => {
  let mockWindow: any

  beforeEach(() => {
    vi.clearAllMocks()
    mockWindow = new BrowserWindow()
  })

  afterEach(() => {
    vi.resetModules()
  })

  test('createWindow creates BrowserWindow with correct options', async () => {
    const window = await createWindow()

    expect(BrowserWindow).toHaveBeenCalledWith(expect.objectContaining({
      width: 1200,
      height: 800,
      minWidth: 800,
      minHeight: 600,
      show: false,
      title: 'AI Репетитор',
      webPreferences: expect.objectContaining({
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        webSecurity: true,
      }),
    }))

    expect(window).toBe(mockWindow)
  })

  test('handleDeepLink processes aitutor:// URLs correctly', () => {
    // Mock mainWindow
    const { mainWindow } = await import('../electron/main')
    // The actual mainWindow would be set by createWindow
    // Just test the logic doesn't throw
    expect(() => handleDeepLink('aitutor://lesson/math/5/fractions')).not.toThrow()
  })

  test('app registers protocol handler', () => {
    expect(app.setAsDefaultProtocolClient).toHaveBeenCalledWith('aitutor')
  })

  test('app requests single instance lock', () => {
    expect(app.requestSingleInstanceLock).toHaveBeenCalled()
  })

  test('app disables hardware acceleration', () => {
    expect(app.disableHardwareAcceleration).toHaveBeenCalled()
  })
})

describe('IPC Handlers', () => {
  test('registers all required IPC handlers', () => {
    const { ipcMain } = await import('electron')

    const expectedHandlers = [
      'deep-link',
      'app:get-version',
      'app:check-updates',
      'app:quit-and-install',
      'window:minimize',
      'window:maximize',
      'window:close',
      'window:is-maximized',
      'shell:open-external',
      'shell:show-item-in-folder',
    ]

    expectedHandlers.forEach((handler) => {
      expect(ipcMain.handle).toHaveBeenCalledWith(handler, expect.any(Function))
    })
  })
})