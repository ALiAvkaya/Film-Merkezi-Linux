'use strict'
const { contextBridge, ipcRenderer } = require('electron')

// The packaged bootstrap takes the transport before loading any site modules.
let claimed = false
contextBridge.exposeInMainWorld('takeFilmTransport', progress => {
  if (claimed) throw Error('Transport already initialized')
  claimed = true
  ipcRenderer.on('film-progress', (_event, id, bytes) => progress(id, bytes))
  return message => ipcRenderer.invoke('film-request', message)
})
