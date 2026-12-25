'use strict'

// The core verifies the signatures, maintains the origin lists and checks every
// redirect in bootstrap/update-http.js. Only individual HTTP requests leave it.
window.FilmLinuxTransport = (() => {
  let receive
  const send = window.takeFilmTransport((id, loaded) => receive({ data: { kind: 'progress', id, loaded } }))
  return {
    supported: () => true,
    create() {
      if (receive) throw Error('Transport already in use')
      return {
        addEventListener(type, fn) { if (type === 'message') receive = fn },
        start() {
          receive({ data: { kind: 'ready', protocol: 1, policy: 1, tls: true, binary: true,
            repositoryTrust: 1, maxOrigins: 256 } })
        },
        async postMessage(message) {
          const { id, kind } = message
          if (kind === 'cancel') return send(message).catch(() => {})
          let result
          try {
            if (kind === 'request') result = await send(message)
          } catch {
            result = { code: -1, stage: 'network' }
          }
          receive({ data: { kind: 'result', id, code: 0, ...result } })
        }
      }
    }
  }
})()
