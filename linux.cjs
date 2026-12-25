'use strict'
const { app, BrowserWindow, ipcMain, net, protocol, screen, session } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { request } = require('./network.cjs')

const home = 'film://app/index.html'
const root = path.join(__dirname, 'uygulama')
app.setName('Film Merkezi')
app.setDesktopName('film-merkezi.desktop')
app.enableSandbox()
protocol.registerSchemesAsPrivileged([{
  scheme: 'film', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true }
}])

async function localFile({ url, method }) {
  const { host, pathname } = new URL(url)
  if (method !== 'GET' || host !== 'app' || !/^\/[a-zA-Z0-9_./-]+$/.test(pathname) ||
      pathname.includes('..')) return new Response(null, { status: 403 })
  try {
    const result = await net.fetch(pathToFileURL(path.join(root, pathname)).href)
    const headers = new Headers(result.headers)
    headers.set('Content-Security-Policy', [
      "default-src 'none'", "script-src 'self' blob:", "style-src 'self' 'unsafe-inline' blob:",
      "connect-src 'self' https: blob:", "img-src 'self' https: data: blob:",
      "media-src 'self' https: blob:", "worker-src 'self' blob:", "base-uri 'none'", "form-action 'none'"
    ].join('; '))
    return new Response(result.body, { status: result.status, headers })
  } catch {
    return new Response(null, { status: 404 })
  }
}

function openWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize
  // TV arayüzü 1920 × 1080 üzerine kurulu. Pencereyi 16:9 oranında tutuyoruz.
  const scale = Math.min(0.83, width / 2000, height / 1190)
  const win = new BrowserWindow({
    width: Math.round(1920 * scale), height: Math.round(1080 * scale),
    minWidth: 720, minHeight: 420, useContentSize: true, backgroundColor: '#0c1421',
    icon: path.join(root, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), sandbox: true,
      contextIsolation: true, nodeIntegration: false, spellcheck: false, autoplayPolicy: 'no-user-gesture-required' }
  })
  win.removeMenu()
  const web = win.webContents
  web.setWindowOpenHandler(() => ({ action: 'deny' }))
  web.on('will-navigate', (event, url) => { if (url !== home) event.preventDefault() })
  web.on('before-input-event', (event, key) => {
    if (key.type !== 'keyDown' || key.isAutoRepeat) return
    if (key.key === 'F11') {
      event.preventDefault()
      win.setFullScreen(!win.isFullScreen())
    } else if (key.control && key.code === 'KeyQ') win.close()
  })
  const jobs = new Map()
  function stop() {
    for (const job of jobs.values()) job.abort()
    jobs.clear()
  }
  web.on('did-start-navigation', details => {
    if (details.isMainFrame && !details.isSameDocument) stop()
  })
  win.on('closed', stop)
  ipcMain.handle('film-request', async (event, message) => {
    if (event.sender !== web || event.senderFrame !== web.mainFrame ||
        web.getURL() !== home || !Number.isSafeInteger(message?.id)) throw Error('Invalid sender')
    const { id } = message
    if (message.kind === 'cancel') return jobs.get(id)?.abort()
    if (message.kind !== 'request' || jobs.size >= 4 || jobs.has(id)) throw Error('Invalid request')
    const job = new AbortController()
    jobs.set(id, job)
    try {
      return await request(message, job.signal, loaded => {
        if (jobs.get(id) === job) web.send('film-progress', id, loaded)
      })
    } finally {
      if (jobs.get(id) === job) jobs.delete(id)
    }
  })
  win.loadURL(home)
  return win
}

function start() {
  protocol.handle('film', localFile)
  const profile = session.defaultSession
  profile.setPermissionRequestHandler((_web, _name, reply) => reply(false))
  profile.setPermissionCheckHandler(() => false)
  profile.on('will-download', event => event.preventDefault())
  return openWindow()
}

module.exports = { start }
