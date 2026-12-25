'use strict'
const { contextBridge, ipcRenderer } = require('electron')

// Başlatıcı ağ bağlantısını eklentiler yüklenmeden önce bir kez devralır.
let claimed = false
contextBridge.exposeInMainWorld('takeFilmTransport', progress => {
  if (claimed) throw Error('Transport already initialized')
  claimed = true
  ipcRenderer.on('film-progress', (_event, id, bytes) => progress(id, bytes))
  return message => ipcRenderer.invoke('film-request', message)
})
