import { Capacitor } from '@capacitor/core'
import { BackgroundRunner } from '@capacitor/background-runner'
import { Network } from '@capacitor/network'
import { LocalNotifications } from '@capacitor/local-notifications'
import { App } from '@capacitor/app'

export interface PendingProgress {
  id: string
  lessonId: string
  userId: string
  answers: Record<string, any>
  score: number
  xpEarned: number
  completedAt: number
  synced: boolean
  retryCount: number
}

const DB_NAME = 'aitutor-offline'
const STORE_NAME = 'pending-progress'
const DB_VERSION = 1
const SYNC_INTERVAL = 5 * 60 * 1000 // 5 minutes
const MAX_RETRIES = 5

class OfflineSync {
  private db: IDBDatabase | null = null
  private syncTimer: ReturnType<typeof setInterval> | null = null
  private isOnline = true
  private syncInProgress = false

  async init(): Promise<void> {
    // Initialize IndexedDB
    this.db = await this.openDB()

    // Listen for network changes
    Network.addListener('networkStatusChange', (status) => {
      this.isOnline = status.connected
      if (status.connected && !this.syncInProgress) {
        this.syncPendingProgress()
      }
    })

    // Get initial network status
    const status = await Network.getStatus()
    this.isOnline = status.connected

    // Set up periodic sync
    this.startPeriodicSync()

    // Set up background runner for iOS/Android
    if (Capacitor.isNativePlatform()) {
      await this.setupBackgroundRunner()
    }

    // Listen for app state changes
    App.addListener('appStateChange', ({ isActive }) => {
      if (isActive && this.isOnline && !this.syncInProgress) {
        this.syncPendingProgress()
      }
    })
  }

  private openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
          store.createIndex('synced', 'synced', { unique: false })
          store.createIndex('lessonId', 'lessonId', { unique: false })
        }
      }
    })
  }

  private async setupBackgroundRunner(): Promise<void> {
    try {
      // Background Runner runs JS in background on iOS/Android
      // Note: This requires the @capacitor/background-runner plugin and native setup
      // For now, we'll use the foreground sync with periodic timer
      console.log('Background runner available:', BackgroundRunner !== undefined)
    } catch (e) {
      console.warn('Background runner not available:', e)
    }
  }

  private startPeriodicSync(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer)
    }
    this.syncTimer = setInterval(() => {
      if (this.isOnline && !this.syncInProgress) {
        this.syncPendingProgress()
      }
    }, SYNC_INTERVAL)
  }

  async queueProgress(progress: Omit<PendingProgress, 'id' | 'synced' | 'retryCount'>): Promise<string> {
    if (!this.db) await this.init()

    const id = `progress_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const item: PendingProgress = {
      ...progress,
      id,
      synced: false,
      retryCount: 0,
    }

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const request = store.add(item)
      request.onsuccess = () => resolve(id)
      request.onerror = () => reject(request.error)
    })
  }

  async getPendingProgress(): Promise<PendingProgress[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const index = store.index('synced')
      const request = index.getAll(false) // Only unsynced items
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async markSynced(id: string): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const getRequest = store.get(id)
      getRequest.onsuccess = () => {
        const item = getRequest.result
        if (item) {
          item.synced = true
          const putRequest = store.put(item)
          putRequest.onsuccess = () => resolve()
          putRequest.onerror = () => reject(putRequest.error)
        } else {
          resolve()
        }
      }
      getRequest.onerror = () => reject(getRequest.error)
    })
  }

  async incrementRetryCount(id: string): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const getRequest = store.get(id)
      getRequest.onsuccess = () => {
        const item = getRequest.result
        if (item) {
          item.retryCount += 1
          const putRequest = store.put(item)
          putRequest.onsuccess = () => resolve()
          putRequest.onerror = () => reject(putRequest.error)
        } else {
          resolve()
        }
      }
      getRequest.onerror = () => reject(getRequest.error)
    })
  }

  async removeOldSynced(maxAge = 7 * 24 * 60 * 60 * 1000): Promise<number> {
    if (!this.db) await this.init()

    const cutoff = Date.now() - maxAge
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const index = store.index('synced')
      const request = index.openCursor(IDBKeyRange.only(true))
      let count = 0

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result
        if (cursor) {
          const item = cursor.value as PendingProgress
          if (item.completedAt < cutoff) {
            cursor.delete()
            count++
          }
          cursor.continue()
        } else {
          resolve(count)
        }
      }
      request.onerror = () => reject(request.error)
    })
  }

  private async syncPendingProgress(): Promise<void> {
    if (this.syncInProgress || !this.isOnline) return

    this.syncInProgress = true

    try {
      const pending = await this.getPendingProgress()

      for (const item of pending) {
        if (item.retryCount >= MAX_RETRIES) {
          console.warn(`Max retries reached for progress ${item.id}, skipping`)
          await this.markSynced(item.id) // Mark as synced to stop retrying
          continue
        }

        try {
          const response = await fetch('/api/lessons/sync-progress', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              // Include auth token from storage/cookies
            },
            body: JSON.stringify({
              lessonId: item.lessonId,
              answers: item.answers,
              score: item.score,
              xpEarned: item.xpEarned,
              completedAt: new Date(item.completedAt).toISOString(),
            }),
          })

          if (response.ok) {
            await this.markSynced(item.id)

            // Notify user of successful sync
            await LocalNotifications.schedule({
              notifications: [{
                title: 'Прогресс синхронизирован',
                body: `Урок завершён, получено ${item.xpEarned} XP`,
                id: parseInt(item.id.slice(-8), 16) % 1000000,
                schedule: { at: new Date(Date.now() + 1000) },
              }],
            })
          } else {
            await this.incrementRetryCount(item.id)
            console.warn(`Sync failed for ${item.id}: ${response.status}`)
          }
        } catch (error) {
          await this.incrementRetryCount(item.id)
          console.error(`Sync error for ${item.id}:`, error)
        }
      }

      // Clean up old synced items
      await this.removeOldSynced()
    } finally {
      this.syncInProgress = false
    }
  }

  async forceSync(): Promise<void> {
    if (this.isOnline) {
      await this.syncPendingProgress()
    }
  }

  destroy(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer)
      this.syncTimer = null
    }
    Network.removeAllListeners()
    App.removeAllListeners()
  }
}

// Singleton instance
export const offlineSync = new OfflineSync()

// React hook
import { useState, useEffect } from 'react'

export function useOfflineSync() {
  const [pendingCount, setPendingCount] = useState(0)
  const [isSyncing, setIsSyncing] = useState(false)
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    const checkPending = async () => {
      const pending = await offlineSync.getPendingProgress()
      setPendingCount(pending.length)
    }

    checkPending()
    const interval = setInterval(checkPending, 30000) // Check every 30s
    return () => clearInterval(interval)
  }, [])

  const sync = async () => {
    setIsSyncing(true)
    await offlineSync.forceSync()
    setIsSyncing(false)
    const pending = await offlineSync.getPendingProgress()
    setPendingCount(pending.length)
  }

  return {
    pendingCount,
    isSyncing,
    isOnline,
    sync,
    queueProgress: offlineSync.queueProgress.bind(offlineSync),
  }
}