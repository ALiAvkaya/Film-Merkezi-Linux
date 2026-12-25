'use strict'
const dns = require('node:dns').promises
const http = require('node:http')
const https = require('node:https')
const { BlockList, isIPv4 } = require('node:net')

const blocked = new BlockList()
for (const [ip, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24],
  ['224.0.0.0', 3]
]) blocked.addSubnet(ip, prefix)

async function request(message, signal, progress) {
  const { url, method, binary, body, byteLimit, referer, userList } = message
  const target = new URL(url)
  const tls = target.protocol === 'https:'
  if ((!tls && !(userList && target.protocol === 'http:')) || target.username || target.password ||
      (!userList && target.port) || target.hostname.includes(':') ||
      !['GET', 'POST'].includes(method) || typeof body !== 'string' || Buffer.byteLength(body) > 262144 ||
      !Number.isSafeInteger(byteLimit) || byteLimit < 1 || byteLimit > (binary ? 32 : 2) * 1048576) {
    throw Error('Invalid request')
  }
  const headers = { 'User-Agent': 'Film-Merkezi-Linux/1.0', 'Accept-Encoding': 'identity' }
  for (const key of ['Range', 'Origin', 'Content-Type', 'X-Requested-With', 'User-Agent']) {
    const value = message.headers?.[key]
    if (typeof value === 'string' && value.length <= 2048) headers[key] = value
  }
  if (referer && /^https?:\/\//i.test(referer) && referer.length <= 4096) headers.Referer = referer
  if (method === 'POST') headers['Content-Length'] = Buffer.byteLength(body)

  // DNS yanıtı değişse bile bağlantı yalnızca kontrol edilen IP'ye gider.
  // Yönlendirmeleri çekirdek her yeni adres için yeniden değerlendirir.
  const { address } = await dns.lookup(target.hostname, { family: 4 })
  if (!isIPv4(address) || blocked.check(address)) throw Error('Non-public address')
  const options = { method, signal, headers, family: 4, agent: false,
    lookup: (_host, _opts, done) => done(null, address, 4) }
  const response = await new Promise((resolve, reject) => {
    const req = (tls ? https : http).request(target, options, resolve)
    req.on('error', reject)
    req.setTimeout(30000, () => req.destroy(Error('Timeout')))
    req.end(method === 'POST' ? body : undefined)
  })
  const status = response.statusCode
  if (status < 200 || status >= 300) {
    response.destroy()
    return { status, location: response.headers.location }
  }
  const chunks = []
  let size = 0
  for await (const chunk of response) {
    size += chunk.length
    if (size > byteLimit) return { stage: 'size', code: -1, byteLimitExceeded: true, byteLimit }
    if (chunks.length === 0) progress(size)
    chunks.push(chunk)
  }
  const data = Buffer.concat(chunks)
  return {
    status, mimeType: response.headers['content-type'], contentRange: response.headers['content-range'],
    ...(binary ? { data: data.buffer.slice(data.byteOffset, data.byteOffset + data.length) } : { body: data.toString('utf8') })
  }
}
module.exports = { request }
