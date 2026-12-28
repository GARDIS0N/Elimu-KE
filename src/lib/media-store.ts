/*
 * Browser-local media store (IndexedDB) for uploaded PDFs, images, audio and
 * video. Metadata lives in the app database (localStorage); binary files live
 * here so the JSON database stays small. This is a local-first store: files are
 * available on this device/browser only, until a cloud storage provider is wired
 * in for production.
 */

const DB_NAME = 'elimu.media'
const STORE = 'blobs'
const DB_VERSION = 1

interface StoredBlob {
  key: string
  blob: Blob
  name: string
  type: string
  size: number
  createdAt: string
}

export function mediaStorageSupported(): boolean {
  return typeof indexedDB !== 'undefined'
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!mediaStorageSupported()) {
      reject(new Error('This browser does not support local file storage (IndexedDB).'))
      return
    }
    let request: IDBOpenDBRequest
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION)
    } catch {
      reject(new Error('Local file storage is unavailable in this browser mode.'))
      return
    }
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'key' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(new Error(request.error?.message || 'Could not open local file storage.'))
    request.onblocked = () => reject(new Error('Local file storage is blocked by another tab. Close other tabs and try again.'))
  })
}

function runTransaction<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openMediaDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        let tx: IDBTransaction
        try {
          tx = db.transaction(STORE, mode)
        } catch {
          db.close()
          reject(new Error('Local file storage could not be opened for writing.'))
          return
        }
        const request = operation(tx.objectStore(STORE))
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(new Error(request.error?.message || 'Local file storage request failed.'))
        tx.oncomplete = () => db.close()
        tx.onerror = () => reject(new Error(tx.error?.message || 'Local file storage transaction failed.'))
        tx.onabort = () => reject(new Error(tx.error?.message || 'Local file storage transaction was aborted (the device may be out of space).'))
      }),
  )
}

export async function putMediaBlob(key: string, file: Blob, fileName?: string): Promise<void> {
  const record: StoredBlob = {
    key,
    blob: file,
    name: fileName || (file instanceof File ? file.name : 'file'),
    type: file.type || '',
    size: file.size,
    createdAt: new Date().toISOString(),
  }
  await runTransaction('readwrite', (store) => store.put(record))
}

export async function getMediaBlob(key: string): Promise<Blob | null> {
  const record = await runTransaction<StoredBlob | undefined>('readonly', (store) => store.get(key))
  return record?.blob ?? null
}

export async function deleteMediaBlob(key: string): Promise<void> {
  await runTransaction('readwrite', (store) => store.delete(key))
}

export async function deleteMediaBlobs(keys: string[]): Promise<void> {
  for (const key of keys) {
    if (!key) continue
    try {
      await deleteMediaBlob(key)
    } catch {
      /* best effort cleanup */
    }
  }
}
