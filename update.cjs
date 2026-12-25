'use strict'
const fs = require('node:fs/promises')
const path = require('node:path')
const { createHash, randomUUID } = require('node:crypto')
const { pipeline } = require('node:stream/promises')
const { version } = require('./package.json')

const repo = 'ALiAvkaya/Film-Merkezi-Linux'
const owner = 19662180
const file = 'Film-Merkezi-Linux-x86_64.AppImage'
const base = 'https://github.com/' + repo + '/releases/download/'

function selectRelease(release) {
  if (release.draft || release.prerelease || release.author?.id !== owner ||
      !/^v(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(release.tag_name)) return null
  const next = release.tag_name.slice(1).split('.').map(Number)
  const current = version.split('.').map(Number)
  const change = next.findIndex((part, i) => part !== current[i])
  if (change < 0 || next[change] < current[change]) return null
  const asset = release.assets?.find(item => item.name === file)
  const url = base + release.tag_name + '/' + file
  if (asset?.browser_download_url !== url || asset.uploader?.id !== owner ||
      asset.state !== 'uploaded' || !/^sha256:[a-f0-9]{64}$/.test(asset.digest) ||
      !Number.isSafeInteger(asset.size) || asset.size <= 0 || asset.size > 350 * 1024 * 1024) return null
  return { tag: release.tag_name, url, size: asset.size, digest: asset.digest }
}

async function download(url) {
  const signal = AbortSignal.timeout(300000)
  const options = { signal, redirect: 'manual' }
  let response = await fetch(url, options)
  if (response.status === 302) {
    const target = new URL(response.headers.get('location'))
    if (target.origin !== 'https://release-assets.githubusercontent.com') throw Error('Unexpected host')
    response = await fetch(target, options)
  }
  if (response.status !== 200) throw Error('Download failed')
  return response.body
}

// Keep the current executable intact until the complete download is verified.
async function replaceImage(image, release, stream) {
  const original = await fs.lstat(image)
  if (!original.isFile() || original.uid !== process.getuid()) throw Error('Not a user-owned AppImage')
  const temp = path.join(path.dirname(image), '.film-' + randomUUID() + '.part')
  const handle = await fs.open(temp, 'wx', 0o600)
  try {
    const hash = createHash('sha256')
    let size = 0
    await pipeline(stream, async function* (chunks) {
      for await (const chunk of chunks) {
        size += chunk.length
        if (size > release.size) throw Error('Download too large')
        hash.update(chunk)
        yield chunk
      }
    }, handle.createWriteStream())
    if (size !== release.size || 'sha256:' + hash.digest('hex') !== release.digest) throw Error('Invalid digest')
    const current = await fs.lstat(image)
    if (current.ino !== original.ino || current.dev !== original.dev) throw Error('Image changed')
    await fs.chmod(temp, 0o755)
    await fs.rename(temp, image)
  } finally {
    await handle.close()
    await fs.unlink(temp).catch(() => {})
  }
}

async function checkAppImage(win, dialog) {
  const image = process.env.APPIMAGE
  if (!image || !path.isAbsolute(image) || !image.endsWith('.AppImage') ||
      !process.env.APPDIR || path.dirname(process.execPath) !== process.env.APPDIR) return
  let release
  try {
    const result = await fetch('https://api.github.com/repos/' + repo + '/releases/latest', {
      redirect: 'error', signal: AbortSignal.timeout(10000), headers: { 'User-Agent': 'Film-Merkezi-Linux/' + version }
    })
    if (result.ok) release = selectRelease(await result.json())
  } catch { return }
  if (!release || win.isDestroyed()) return
  const { response } = await dialog.showMessageBox(win, {
    type: 'question', message: 'Film Merkezi Linux ' + release.tag + ' hazır',
    detail: 'GitHub üzerinden ' + Math.ceil(release.size / 1048576) +
      ' MiB indirilecek. Doğrulama tamamlanınca mevcut AppImage dosyası yenilenecek.',
    buttons: ['Güncelle', 'Daha sonra'], defaultId: 1, cancelId: 1
  })
  if (response !== 0 || win.isDestroyed()) return
  win.setProgressBar(2)
  let message = 'Güncellendi. Yeni sürüm için uygulamayı kapatıp yeniden açın.'
  try {
    await replaceImage(image, release, await download(release.url))
  } catch {
    message = 'Güncelleme uygulanamadı. Bağlantıyı ve AppImage klasörünün yazma iznini kontrol edin.'
  }
  if (!win.isDestroyed()) {
    win.setProgressBar(-1)
    await dialog.showMessageBox(win, { message })
  }
}

module.exports = { selectRelease, replaceImage, checkAppImage }
