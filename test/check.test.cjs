'use strict'
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { createHash, verify } = require('node:crypto')
const { join } = require('node:path')
const { request } = require('../network.cjs')
const read = path => readFileSync(join(__dirname, '..', 'uygulama', path))

function signed(path, key) {
  const raw = read(path + '.json')
  const value = JSON.parse(raw)
  const publicKey = { key: Buffer.from(key || value.publicKey, 'base64'), type: 'spki', format: 'der' }
  const signature = Buffer.from(read(path + '.sig').toString(), 'base64')
  assert.ok(verify('sha256', raw, publicKey, signature), path)
  return value
}

test('Signed 2.4.0 core and all bundled file hashes', () => {
  const { publicKey } = JSON.parse(read('bootstrap/config.js').toString().split(' = ')[1].trim().slice(0,-1))
  const manifest = signed('bundled/manifest', publicKey)
  assert.equal(manifest.version, '2.4.0')
  for (const file of manifest.files) {
    const data = read(file.path)
    assert.equal(data.length, file.size, file.path)
    assert.equal(createHash('sha256').update(data).digest('hex'), file.sha256, file.path)
  }
})

test('Six pinned GitHub repositories, no copied indexes', () => {
  const ids = new Set()
  for (const repo of JSON.parse(read('depolar/list.json'))) {
    assert.match(repo.fingerprint, /^[0-9a-f]{64}$/)
    assert.ok(Number.isInteger(repo.revision) && repo.revision > 0)
    assert.ok(repo.url.startsWith('https://raw.githubusercontent.com/' + repo.name + '/main/'))
    ids.add(repo.id + ':' + repo.fingerprint)
  }
  assert.equal(ids.size, 6)
  assert.deepEqual(require('node:fs').readdirSync(join(__dirname, '../uygulama/depolar')), ['list.json'])
})

test('Reject mismatched publishers and old catalogs, retry only failed imports', async () => {
  const seed = require('node:vm').runInNewContext(read('linux/catalogs.js') + '\nseedCatalogs', {
    navigator: { onLine: true }, FilmBootProgress: { stage() {} }, setTimeout, clearTimeout
  })
  const entries = JSON.parse(read('depolar/list.json')).slice(0, 4)
  const state = { repositories: {} }
  const approved = []
  let invalid = true
  let current
  const manager = {
    state, core: { local: () => JSON.stringify(entries) },
    probe(url) {
      current = entries.find(entry => entry.url === url)
      const candidate = { repository: { ...current }, fingerprint: current.fingerprint }
      if (invalid && current === entries[1]) candidate.fingerprint = 'unexpected'
      if (invalid && current === entries[2]) candidate.repository.id = 'unexpected'
      if (invalid && current === entries[3]) candidate.repository.revision--
      return candidate
    },
    approve() { approved.push(current.url) },
    renameRepository() {}, discardCandidate() {}, commit(fn) { fn(state) }
  }
  await seed(manager)
  assert.deepEqual(approved, [entries[0].url])
  assert.equal(state.linuxSeeded, false)
  // The first repository is no longer present when the failed ones are retried.
  invalid = false
  await seed(manager)
  await seed(manager)
  assert.equal(state.linuxSeeded, true)
  assert.deepEqual(approved, entries.map(entry => entry.url))
})

test('Linux transport rejects private targets, unsupported schemes, credentials and oversized requests', async () => {
  const base = { method: 'GET', body: '', byteLimit: 1024 }
  for (const url of ['file:///etc/hosts', 'http://example.org', 'https://user:pass@example.org',
    'https://127.1', 'https://[::1]', 'https://169.254.169.254', 'https://192.168.0.1', 'https://10.1.2.3']) {
    await assert.rejects(request({ ...base, url }), /Invalid request|Non-public address/)
  }
  await assert.rejects(request({ ...base, url: 'https://example.org', byteLimit: 3000000 }), /Invalid request/)
})
