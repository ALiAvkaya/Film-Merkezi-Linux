'use strict'
const { app, BrowserWindow, dialog } = require('electron')
const { start } = require('./linux.cjs')

// Kısayola tekrar tıklandığında aynı profili iki pencereyle açmayalım.
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.whenReady().then(start).then(win => {
    require('./update.cjs').checkAppImage(win, dialog).catch(() => {})
  })
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0]
    if (win?.isMinimized()) win.restore()
    win?.focus()
  })
  app.on('window-all-closed', () => app.quit())
}
