import { autoUpdater, UpdateInfo, ProgressInfo } from 'electron-updater'
import { app, dialog, BrowserWindow } from 'electron'
import log from 'electron-log'
import { join } from 'path'

// Configure electron-log
log.initialize({ preload: true })
log.transports.file.level = 'info'
log.transports.console.level = 'debug'

autoUpdater.logger = log
autoUpdater.autoDownload = true
autoUpdater.autoInstallOnAppQuit = true
autoUpdater.allowPrerelease = false
autoUpdater.forceDevUpdateConfig = true // Allow update checks in development

// GitHub Releases configuration
if (!app.isPackaged) {
  autoUpdater.updateConfigPath = join(__dirname, '../../dev-app-update.yml')
}

let mainWindow: BrowserWindow | null = null

export function setMainWindow(window: BrowserWindow): void {
  mainWindow = window
}

export function setupUpdater(): void {
  // Check for updates on startup
  autoUpdater.checkForUpdatesAndNotify().catch((err) => {
    log.error('Failed to check for updates on startup:', err)
  })

  // Check for updates every 4 hours
  setInterval(() => {
    autoUpdater.checkForUpdatesAndNotify().catch((err) => {
      log.error('Failed to check for updates:', err)
    })
  }, 4 * 60 * 60 * 1000)

  // Event handlers
  autoUpdater.on('checking-for-update', () => {
    log.info('Checking for updates...')
    sendToRenderer('update-status', { status: 'checking' })
  })

  autoUpdater.on('update-available', (info: UpdateInfo) => {
    log.info('Update available:', info.version)
    sendToRenderer('update-available', {
      version: info.version,
      releaseNotes: info.releaseNotes,
      releaseDate: info.releaseDate,
    })

    // Notify user via dialog (non-blocking)
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('update-available', {
        version: info.version,
        releaseNotes: info.releaseNotes,
      })
    }
  })

  autoUpdater.on('update-not-available', (info: UpdateInfo) => {
    log.info('Update not available:', info.version)
    sendToRenderer('update-status', { status: 'no-update', version: info.version })
  })

  autoUpdater.on('error', (err: Error) => {
    log.error('Update error:', err)
    sendToRenderer('update-error', { error: err.message })
  })

  autoUpdater.on('download-progress', (progress: ProgressInfo) => {
    log.info(`Download progress: ${progress.percent}% (${progress.bytesPerSecond} bytes/s)`)
    sendToRenderer('download-progress', {
      percent: progress.percent,
      bytesPerSecond: progress.bytesPerSecond,
      total: progress.total,
      transferred: progress.transferred,
    })
  })

  autoUpdater.on('update-downloaded', (info: UpdateInfo) => {
    log.info('Update downloaded:', info.version)
    sendToRenderer('update-downloaded', {
      version: info.version,
      releaseNotes: info.releaseNotes,
      releaseDate: info.releaseDate,
    })

    // Show notification to user
    if (mainWindow && !mainWindow.isDestroyed()) {
      const response = dialog.showMessageBoxSync(mainWindow, {
        type: 'info',
        title: 'Обновление готово',
        message: `Версия ${info.version} загружена и готова к установке.`,
        detail: 'Приложение будет обновлено при следующем запуске. Хотите перезапустить сейчас?',
        buttons: ['Перезапустить сейчас', 'Позже'],
        defaultId: 0,
        cancelId: 1,
      })

      if (response === 0) {
        autoUpdater.quitAndInstall()
      }
    }
  })
}

function sendToRenderer(channel: string, data: any): void {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, data)
  }
}

// Manual update check (called from renderer)
export async function checkForUpdatesManual(): Promise<{ updateAvailable: boolean; version?: string } | null> {
  try {
    const result = await autoUpdater.checkForUpdates()
    if (result) {
      return { updateAvailable: true, version: result.updateInfo.version }
    }
    return { updateAvailable: false }
  } catch (err) {
    log.error('Manual update check failed:', err)
    return null
  }
}

// Quit and install
export function quitAndInstall(): void {
  autoUpdater.quitAndInstall()
}

// Get current version
export function getCurrentVersion(): string {
  return app.getVersion()
}

// Get feed URL (for debugging)
export function getFeedURL(): string | null | undefined {
  return autoUpdater.getFeedURL()
}