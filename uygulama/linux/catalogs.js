'use strict'

// Remember only failed imports. A repository the user removed must stay removed.
async function seedCatalogs(manager) {
  if (manager.blocked || manager.state.linuxSeeded) return
  const entries = JSON.parse(await manager.core.local('depolar/list.json'))
  const pending = manager.state.linuxPending || entries.map(entry => entry.url)
  const retry = []
  const deadline = Date.now() + 18000
  for (const entry of entries) {
    if (!pending.includes(entry.url)) continue
    const repos = Object.values(manager.state.repositories)
    if (repos.some(repo => repo.url === entry.url ||
      (repo.publisherId === entry.id && repo.fingerprint === entry.fingerprint))) continue
    if (!navigator.onLine || Date.now() >= deadline) {
      retry.push(entry.url)
      continue
    }
    FilmBootProgress.stage('Depolar doğrulanıyor…', 'Verifying repositories…', entries.indexOf(entry), entries.length)
    const timer = setTimeout(() => manager.cancel(), Math.max(1, deadline - Date.now()))
    try {
      const candidate = await manager.probe(entry.url)
      clearTimeout(timer)
      if (candidate.fingerprint !== entry.fingerprint || candidate.repository.id !== entry.id ||
          candidate.repository.revision < entry.revision) throw Error('Unexpected publisher or revision')
      const id = await manager.approve()
      await manager.renameRepository(id, entry.name)
    } catch (error) {
      manager.discardCandidate()
      retry.push(entry.url)
      console.warn('Depo eklenemedi', entry.name, error.message)
    } finally {
      clearTimeout(timer)
    }
  }
  await manager.commit(state => {
    state.linuxSeeded = !retry.length
    state.linuxPending = retry
  })
}
