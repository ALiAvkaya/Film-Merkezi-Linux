'use strict'

// Store only the application's records, with no access to filesystem paths.
window.FilmUpdateStore = class {
  constructor(name = 'film-update') {
    if (!['film-update', 'film-plugins'].includes(name)) throw Error('Invalid namespace')
    this.name = name
  }

  ready() {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open(this.name, 1)
      open.onupgradeneeded = () => open.result.createObjectStore('files')
      open.onerror = () => reject(open.error)
      open.onsuccess = () => {
        this.db = open.result
        resolve()
      }
    })
  }

  run(mode, operation) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('files', mode)
      const request = operation(tx.objectStore('files'))
      tx.oncomplete = () => resolve(request.result ?? null)
      tx.onabort = () => reject(tx.error)
    })
  }

  read(name) { return this.run('readonly', files => files.get(name)) }
  write(name, text) { return this.run('readwrite', files => files.put(text, name)) }
  remove(name) { return this.run('readwrite', files => files.delete(name)) }
  async list() {
    const keys = await this.run('readonly', files => files.getAllKeys())
    return keys.filter(key => /^obj-[a-f0-9]{64}\.txt$/.test(key))
  }
  async freeBytes() {
    const { quota, usage } = await navigator.storage.estimate()
    return quota ? quota - usage : null
  }
}
