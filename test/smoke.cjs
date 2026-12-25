'use strict'
const { app } = require('electron')
const online = process.argv.includes('--online')
// Chromium'u çevrimdışı yapmak ana sürecin Node HTTPS isteklerini durdurmaz.
if (!online) require('../network.cjs').request = async () => { throw Error('Offline test') }
const { start } = require('../linux.cjs')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const { setTimeout: delay } = require('node:timers/promises')
const dir = fs.mkdtempSync('/tmp/film-test-')
process.on('uncaughtException', error => { console.error(error); app.exit(1) })
setTimeout(() => { console.error('Smoke test timeout'); app.exit(1) }, 90000)
app.setPath('userData', dir)
app.whenReady().then(async () => {
  const win = start()
  const web = win.webContents
  web.on('console-message', details => console.log(details.level, String(details.message).slice(0,300)))
  web.on('did-fail-load', (_e, code, msg) => console.error(code, msg))
  const js = source => web.executeJavaScript(source)
  const shot = async name => fs.writeFileSync(dir + '/' + name + '.png', (await web.capturePage()).toPNG())
  const wait = async source => {
    for (let i = 0; i < 300; i++) {
      if (await js(source)) return
      await delay(100)
    }
    await shot('error')
    throw Error(source + '\n' + await js('document.body.innerText.slice(0,800)'))
  }
  const click = key => js(`document.querySelector('[data-focus="${key}"]').click()`)
  const press = keyCode => {
    web.sendInputEvent({ type: 'keyDown', keyCode })
    web.sendInputEvent({ type: 'keyUp', keyCode })
  }
  console.log(dir)
  await wait("!!document.querySelector('[data-focus=wizard-next]')")
  await shot('start')
  if (!online) await click('wizard-choice-en')
  win.focus()
  web.focus()
  press('Up')
  await wait("document.activeElement.dataset.focus?.startsWith('wizard-choice-')")
  press('Down')
  await wait("document.activeElement.dataset.focus === 'wizard-next'")
  press('Enter')
  await wait("!!document.querySelector('[data-focus=wizard-details]')")
  press('Escape')
  await wait("!!document.querySelector('[data-focus=wizard-choice-tr]')")
  console.log('Arrow keys, Enter and Esc OK')
  await click('wizard-next')
  await click('wizard-details')
  const notice = await js("document.getElementById('legal-card').innerText")
  assert.ok(notice.includes(online ? 'Film Merkezi Linux video barındırmaz' : 'Film Merkezi Linux does not host videos'))
  if (online) assert.ok(notice.includes('kanunen kaldırılamayan'))
  await shot('notice')
  await click('wizard-details')
  await click('wizard-next')
  if (!online) {
    await wait('!!document.querySelector("[data-focus=update-discovery-run]")')
    assert.equal(await js('FilmPlugins.state.linuxPending.length'), 6)
    await js('window.oldPage = true')
    await click('update-discovery-run')
    await wait('!window.oldPage && !!document.querySelector("[data-focus=update-discovery-run]")')
    assert.equal(await js('Object.keys(FilmPlugins.state.repositories).length'), 0)
    console.log('Offline first launch and retry OK')
    win.destroy()
    app.quit()
    return
  }
  await wait('document.querySelectorAll(".linux-repos button").length === 6')
  await delay(250)
  await shot('repos')
  assert.equal(await js('FilmUpdate.status().current'), '2.4.0')
  assert.equal(await js("typeof require"), 'undefined')
  assert.equal(await js("Object.keys(FilmPlugins.state.plugins).length"), 0)
  await click('update-discovery-result-0')
  await click('wizard-next')
  await click('wizard-choose')
  await wait('window.ChainApp?.catalog.panel?.centerView === "new"')
  await delay(200)
  await shot('choose')
  assert.ok(await js("document.getElementById('catalog-modal-card').getBoundingClientRect().width > innerWidth * 0.85"))
  await js('ChainApp.catalog.closePanel(true)')
  await js('FilmUpdateCoordinator.current.cancel()')
  await delay(700)
  await shot('main')
  await js('FilmLegal.showCredits(); document.querySelector("[data-legal=credit-0]").click()')
  await wait("document.getElementById('legal-card').innerText.includes('enesk4yh4n-lab/TizenTV-Film-Merkezi')")
  await shot('original')
  await js('document.querySelector("[data-legal=back]").click(); document.querySelector("[data-legal=credit-1]").click()')
  await wait("document.getElementById('legal-card').innerText.includes('OpenAI Codex')")
  await delay(100)
  await shot('credits')
  await js('document.querySelector("[data-legal=back]").click(); document.querySelector("[data-legal=back]").click()')
  console.log('Setup and plugin selection OK')
  const { execFileSync } = require('node:child_process')
  const fixtures = {
    'test.m3u8': ['application/vnd.apple.mpegurl', '#EXTM3U\n#EXT-X-TARGETDURATION:3\n#EXTINF:3,\ntest.ts\n#EXT-X-ENDLIST\n']
  }
  for (const [file, format, mime] of [['test.mp4', 'mp4', 'video/mp4'], ['test.ts', 'mpegts', 'video/mp2t']]) {
    const args = ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=160x90:rate=24',
      '-t', '3', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-f', format]
    if (format === 'mp4') args.push('-movflags', 'frag_keyframe+empty_moov')
    fixtures[file] = [mime, execFileSync('ffmpeg', [...args, '-'])]
  }
  const protocol = web.session.protocol
  protocol.handle('https', ({ url }) => {
    const item = fixtures[url.replace('https://example.org/', '')]
    if (!item) return new Response(null, { status: 404 })
    return new Response(item[1], { headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': item[0] } })
  })
  for (const [type, file] of [['mp4', 'test.mp4'], ['hls', 'test.m3u8']]) {
    const playback = await js(`new Promise(resolve => {
      const player = ChainApp.engine
      const source = { url: 'https://example.org/${file}', type: '${type}', transport: 'xhr' }
      const engineId = player.choose(source)
      const timer = setTimeout(() => resolve('Playback timeout'), 10000)
      player.open(source, { engineId, mp4Verified: source.mp4Verified }, (event, detail) => {
        if (event === 'ready') player.play()
        if (event === 'error') resolve(detail)
        if (player.video.currentTime > 0.2 && player.video.videoWidth > 0) {
          clearTimeout(timer)
          resolve('playing')
        }
      })
    })`)
    console.log(type, playback)
    assert.equal(playback, 'playing')
    await js('ChainApp.engine.stop()')
  }
  protocol.unhandle('https')
  await js(`ChainApp.liveUI.service.importText('Deneme', '#EXTM3U\\n#EXTINF:-1,Deneme\\nhttps://example.org/test.m3u8', '').then(() => true)`)
  if (process.argv.includes('--online')) {
    const check = await js(`FilmUpdateCoordinator.current.check().then(r => ({
      checked: r.coreChecked, newSites: r.newSites.length, errors: r.errors.map(e => e.message)
    }))`)
    console.log('Update check', check)
    assert.equal(check.checked, true)
    assert.equal(check.errors.length, 0)
  }
  await js('FilmPlugins.removeRepository(Object.keys(FilmPlugins.state.repositories).at(-1))')
  await js('window.oldPage = true')
  web.reload()
  await wait('!window.oldPage && !!window.ChainApp?.liveUI && FilmUpdate.healthy')
  await js('FilmUpdateCoordinator.current.cancel()')
  assert.equal(await js('Object.keys(FilmPlugins.state.repositories).length'), 5)
  assert.equal(await js('ChainApp.liveUI.service.state.lists.length'), 1)
  console.log('Reload, removal and M3U OK')
  if (process.argv.includes('--online')) {
    const search = await js("FilmPlugins.search.search('Film-Merkezi', 'repository', 1).then(r => r.items.map(x => x.fullName)).catch(e => e.message)")
    console.log('GitHub', search)
    assert.ok(Array.isArray(search) && search.length > 0)
    const result = await js(`(async () => {
      const manager = FilmPlugins
      const repo = Object.values(manager.state.repositories).find(r => r.publisherId === 'topluluk-eklentiler')
      await manager.checkRepository(repo.id)
      const r = await FilmNativeTLS.request(repo.url, '', {binary:true}).promise
      if (r.data.byteLength < 1000) throw Error('Binary response missing')
      await manager.download(repo.id, 'p101')
      return Object.values(manager.state.plugins).filter(p => p.pending).map(p => p.id).sort()
    })().catch(e => e.message)`)
    console.log('Verified packages', result)
    assert.deepEqual(result, ['p101', 'r101'])
  }
  win.destroy()
  app.quit()
}).catch(e => { console.error(e); app.exit(1) })
