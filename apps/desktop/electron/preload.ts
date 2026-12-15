import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'
import { join, dirname, basename, extname, resolve } from 'path'

// Type definitions for exposed APIs
interface ElectronAPI {
  // App info
  getVersion: () => Promise<string>
  checkUpdates: () => Promise<{ updateAvailable: boolean; version?: string } | null>
  quitAndInstall: () => void

  // Window controls
  minimize: () => void
  maximize: () => void
  close: () => void
  isMaximized: () => Promise<boolean>

  // Shell
  openExternal: (url: string) => Promise<void>
  showItemInFolder: (path: string) => Promise<void>

  // Deep links
  onDeepLink: (callback: (url: string) => void) => () => void

  // File system (limited)
  fs: {
    readFile: (path: string) => Promise<string>
    writeFile: (path: string, data: string) => Promise<void>
    exists: (path: string) => Promise<boolean>
  }

  // Path utilities
  path: {
    join: (...paths: string[]) => string
    dirname: (path: string) => string
    basename: (path: string, ext?: string) => string
    extname: (path: string) => string
    resolve: (...paths: string[]) => string
  }

  // Platform info
  platform: NodeJS.Platform
  versions: NodeJS.ProcessVersions
}

// Secure IPC channel allowlist
const ALLOWED_CHANNELS = {
  // Main process to renderer
  send: [
    'update-available',
    'update-downloaded',
    'update-error',
    'deep-link',
  ] as const,
  // Renderer to main process
  invoke: [
    'app:get-version',
    'app:check-updates',
    'app:quit-and-install',
    'window:minimize',
    'window:maximize',
    'window:close',
    'window:is-maximized',
    'shell:open-external',
    'shell:show-item-in-folder',
    'deep-link',
    'fs:read',
    'fs:write',
    'fs:exists',
  ] as const,
}

type SendChannel = typeof ALLOWED_CHANNELS.send[number]
type InvokeChannel = typeof ALLOWED_CHANNELS.invoke[number]

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
const electronAPI: ElectronAPI = {
  // App info
  getVersion: () => ipcRenderer.invoke('app:get-version'),
  checkUpdates: () => ipcRenderer.invoke('app:check-updates'),
  quitAndInstall: () => ipcRenderer.invoke('app:quit-and-install'),

  // Window controls
  minimize: () => ipcRenderer.invoke('window:minimize'),
  maximize: () => ipcRenderer.invoke('window:maximize'),
  close: () => ipcRenderer.invoke('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:is-maximized'),

  // Shell
  openExternal: (url: string) => ipcRenderer.invoke('shell:open-external', url),
  showItemInFolder: (path: string) => ipcRenderer.invoke('shell:show-item-in-folder', path),

  // Deep links
  onDeepLink: (callback: (url: string) => void) => {
    const listener = (_event: IpcRendererEvent, url: string) => callback(url)
    ipcRenderer.on('deep-link', listener)
    return () => ipcRenderer.off('deep-link', listener)
  },

  // File system (limited, only allowed paths)
  fs: {
    readFile: (path: string) => ipcRenderer.invoke('fs:read', path),
    writeFile: (path: string, data: string) => ipcRenderer.invoke('fs:write', path, data),
    exists: (path: string) => ipcRenderer.invoke('fs:exists', path),
  },

  // Path utilities (synchronous, using Node.js path module)
  path: {
    join: (...paths: string[]) => join(...paths),
    dirname: (path: string) => dirname(path),
    basename: (path: string, ext?: string) => basename(path, ext),
    extname: (path: string) => extname(path),
    resolve: (...paths: string[]) => resolve(...paths),
  },

  // Platform info
  platform: process.platform,
  versions: process.versions,
}

// Expose the API to the renderer process
contextBridge.exposeInMainWorld('electronAPI', electronAPI)

// Also expose a minimal Node.js-like API for compatibility
contextBridge.exposeInMainWorld('nodeAPI', {
  platform: process.platform,
  versions: process.versions,
})

// Type declarations for TypeScript
declare global {
  interface Window {
    electronAPI: ElectronAPI
    nodeAPI: {
      platform: NodeJS.Platform
      versions: NodeJS.ProcessVersions
    }
  }
}