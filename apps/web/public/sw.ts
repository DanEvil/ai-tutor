// Custom Service Worker for lesson offline sync
// This runs alongside Workbox SW from next-pwa

const LESSON_SYNC_TAG = 'lesson-progress-sync'
const PROGRESS_DB = 'lesson-progress-db'
const PROGRESS_STORE = 'pending-progress'

// IndexedDB helpers
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(PROGRESS_DB, 1)
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains(PROGRESS_STORE)) {
        db.createObjectStore(PROGRESS_STORE, { keyPath: 'id', autoIncrement: true })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function saveProgress(data: any): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PROGRESS_STORE, 'readwrite')
    const store = tx.objectStore(PROGRESS_STORE)
    const request = store.add({ ...data, timestamp: Date.now() })
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

async function getPendingProgress(): Promise<any[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PROGRESS_STORE, 'readonly')
    const store = tx.objectStore(PROGRESS_STORE)
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function clearProgress(ids: number[]): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PROGRESS_STORE, 'readwrite')
    const store = tx.objectStore(PROGRESS_STORE)
    const promises = ids.map(id => {
      const req = store.delete(id)
      return new Promise<void>((res, rej) => {
        req.onsuccess = () => res()
        req.onerror = () => rej(req.error)
      })
    })
    Promise.all(promises).then(() => resolve()).catch(reject)
  })
}

// Sync function
async function syncProgress(): Promise<void> {
  const pending = await getPendingProgress()
  if (pending.length === 0) return

  const syncedIds: number[] = []

  for (const item of pending) {
    try {
      const response = await fetch('/api/lessons/progress/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.data),
      })
      if (response.ok) {
        syncedIds.push(item.id!)
      }
    } catch (e) {
      console.log('Sync failed for item', item.id, e)
      break // Stop on first failure, retry later
    }
  }

  if (syncedIds.length > 0) {
    await clearProgress(syncedIds)
  }
}

// Event listeners
self.addEventListener('sync', (event: any) => {
  if (event.tag === LESSON_SYNC_TAG) {
    event.waitUntil(syncProgress())
  }
})

self.addEventListener('message', (event: any) => {
  if (event.data?.type === 'QUEUE_LESSON_PROGRESS') {
    event.waitUntil(saveProgress(event.data.payload))
    // Register background sync if supported
    const swSelf = self as any
    if ('serviceWorker' in navigator && 'sync' in (swSelf.registration as any)) {
      ;(swSelf.registration as any).sync.register(LESSON_SYNC_TAG).catch(console.error)
    }
  }
})

// Handle online event
self.addEventListener('online', () => {
  syncProgress()
})

// Export for type checking
export {}