'use strict'
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const { createHash } = require('node:crypto')
const { selectRelease, replaceImage } = require('../update.cjs')
const name = 'Film-Merkezi-Linux-x86_64.AppImage'
const tag = 'v99.2.0'
const payload = Buffer.from('test package')
const owner = { id: 19662180 }
const asset = {
  name, uploader: owner, size: payload.length, state: 'uploaded',
  browser_download_url: 'https://github.com/ALiAvkaya/Film-Merkezi-Linux/releases/download/' + tag + '/' + name,
  digest: 'sha256:' + createHash('sha256').update(payload).digest('hex')
}
const release = { tag_name: tag, author: owner, assets: [asset] }

test('Only newer stable AppImages from the expected GitHub account', () => {
  assert.equal(selectRelease(release).tag, tag)
  for (const change of [{ draft: true }, { prerelease: true }, { author: { id: 1 } },
    { assets: [{ ...asset, digest: null }] }, { assets: [{ ...asset, uploader: { id: 1 } }] },
    { assets: [{ ...asset, browser_download_url: 'https://example.org/' }] }]) {
    assert.equal(selectRelease({ ...release, ...change }), null)
  }
  for (const version of ['v' + require('../package.json').version, 'v0.1.0', 'v99.3.0-beta']) {
    assert.equal(selectRelease({ ...release, tag_name: version, assets: [
      { ...asset, browser_download_url: asset.browser_download_url.replace(tag, version) }
    ] }), null)
  }
})

test('Refuse corrupt or incomplete updates and replace only after verification', async t => {
  const dir = await fs.mkdtemp('/tmp/film-update-unit-')
  const target = dir + '/' + name
  t.after(() => fs.rm(dir, { recursive: true }))
  await fs.writeFile(target, 'original')
  for (const bad of [Buffer.from('x'), Buffer.alloc(payload.length), Buffer.alloc(payload.length + 1)]) {
    await assert.rejects(replaceImage(target, asset, [bad]))
    assert.equal(await fs.readFile(target, 'utf8'), 'original')
    assert.deepEqual(await fs.readdir(dir), [name])
  }
  await replaceImage(target, asset, new Response(payload).body)
  assert.deepEqual(await fs.readFile(target), payload)
  assert.equal((await fs.stat(target)).mode & 0o777, 0o755)
})
