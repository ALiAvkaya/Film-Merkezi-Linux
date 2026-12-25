'use strict'

window.FilmLinux = (() => {
  const t = (tr, en) => FilmI18n.language() === 'en' ? en : tr

  function prepareRepositories() {
    const discovery = FilmRepositoryDiscovery
    const render = discovery.render
    discovery.render = function (app, panel, parent, ui) {
      const repos = Object.values(FilmPlugins.state.repositories).filter(repo => repo.enabled)
      if (!panel.wizard || (!repos.length && !FilmPlugins.state.linuxPending?.length)) return render.apply(this, arguments)
      panel.discoveryStarted = true
      document.querySelector('#legal-card h1').textContent = t('Hazır depolar', 'Included repositories')
      parent.replaceChildren()
      if (FilmPlugins.state.linuxPending?.length) {
        ui.text(parent, t('Bazı depolara erişilemedi. İnternet bağlantınızı kontrol edip yeniden deneyin.',
          'Some repositories could not be reached. Check your connection and try again.'))
        ui.button(t('Yeniden dene', 'Retry'), 'update-discovery-run', () => location.reload(), parent, true)
      }
      if (repos.length) ui.text(parent, t('İlk eklentilerinizi kurmak için bir depo seçin. Kayıtlı depolara Güncelleme Merkezi’nden ulaşabilirsiniz.',
        'Choose a repository for your first plugins. Saved repositories are available in the Update Center.'))
      ui.text(parent, t('Eklentiler uygulama yetkileriyle çalışır. Yalnızca güvendiğiniz yayıncılardan kurun.',
        'Plugins run with app permissions. Only install from publishers you trust.'))
      const list = ui.block(parent, 'linux-repos')
      repos.forEach((repo, i) => {
        ui.button(repo.displayName || repo.name, 'update-discovery-result-' + i,
          () => FilmSetupWizard.repositoryAdded(repo.id), list, true)
      })
    }
  }

  function preparePlaylists() {
    const prototype = FilmLiveUI.UI.prototype
    const open = prototype.sourceManager
    prototype.sourceManager = function (kind) {
      open.call(this, kind)
      const dialog = this.dialog
      const next = dialog?.querySelector('[data-focus="iptv-find-github"]')
      if (!next) return
      const button = document.createElement('button')
      button.dataset.focus = 'iptv-device-files'
      button.textContent = t('Bilgisayardan M3U dosyası seç', 'Choose an M3U file')
      button.onclick = () => {
        const picker = document.createElement('input')
        picker.type = 'file'
        picker.accept = '.m3u,.m3u8'
        picker.onchange = async () => {
          const file = picker.files[0]
          if (!file || this.dialog !== dialog) return
          if (file.size > FilmIPTV.maxText) return this.formError(t('Dosya 10 MiB sınırını aşıyor.', 'File exceeds 10 MiB.'))
          try {
            const body = await file.text()
            if (this.dialog === dialog) this.importLocal(file.name, body)
          } catch {
            this.formError(t('Dosya okunamadı.', 'Could not read file.'))
          }
        }
        picker.click()
      }
      next.before(button)
      const error = document.createElement('p')
      error.className = 'iptv-error'
      button.after(error)
    }
  }

  function prepareMP4() {
    // AVPlay is absent. Use Chromium's decoder for plain HTTPS MP4 sources
    // when the source doesn't need special headers or a custom loader.
    const router = PlaybackEngineRouter.prototype
    const choose = router.choose
    router.choose = function (source) {
      const requirements = source.playbackRequirements || {}
      if (source.type === 'mp4' && /^https:\/\//i.test(source.url) &&
          !source.loaderId && !requirements.customLoader && !requirements.requiredHeaders?.length &&
          !source.engineSupport?.html5 && this.video.canPlayType('video/mp4; codecs="avc1.42E01E"')) {
        source.mp4Verified = true
      }
      return choose.call(this, source)
    }
  }

  function prepareUI() {
    const notice = 'Film Merkezi Linux video barındırmaz ve yayın hizmeti sunmaz. Üçüncü taraf kaynaklarını ve eklentileri siz seçersiniz. Linux sürümünün geliştiricileri, hukukun izin verdiği ölçüde bu kaynakların içeriğinden ve kullanımından doğan zararlardan sorumluluk kabul etmez. Yalnızca erişim hakkınız olan içerikleri kullanın.'
    const thanks = 'Film Merkezi’ni geliştirip kaynak kodunu paylaştıkları için enesk4yh4n-lab ve tüm katkıcılara teşekkür ederiz.'
    FilmI18n.register({ messages: [
      [notice, 'Film Merkezi Linux does not host videos or provide a streaming service. You choose third-party sources and plugins. To the extent permitted by law, the Linux developers disclaim liability for third-party content and any harm arising from its use. Only access content you are entitled to use.'],
      [thanks, 'Thank you to enesk4yh4n-lab and all contributors for developing Film Merkezi and sharing its source code.']
    ] })
    window.FilmLegal?.paragraphs?.unshift(notice)
    window.FilmLegal?.credits?.unshift({
      name: 'Film Merkezi TV · @enesk4yh4n-lab',
      by: thanks,
      license: 'MIT',
      files: ['LICENSE', 'THIRD_PARTY_NOTICES.md'],
      url: 'https://github.com/enesk4yh4n-lab/TizenTV-Film-Merkezi',
      source: 'https://www.buymeacoffee.com/destekfilmmerkezi'
    }, {
      name: 'Film Merkezi Linux',
      by: 'Ali Avkaya · Co-author — OpenAI Codex (AI)',
      license: 'MIT · Linux',
      files: ['linux/CREDITS.txt'],
      url: 'https://github.com/ALiAvkaya/Film-Merkezi-Linux'
    })
    if (window.PlaybackEngineRouter) prepareMP4()
    if (window.FilmRepositoryDiscovery && window.FilmSetupWizard) prepareRepositories()
    if (window.FilmLiveUI?.UI?.prototype.sourceManager) preparePlaylists()
    window.tizen = { application: { getCurrentApplication: () => ({ exit: () => window.close() }) } }
    window.addEventListener('keydown', event => {
      if (event.code !== 'Space' || event.target.matches?.('input,textarea,[contenteditable]')) return
      const player = window.ChainApp?.controller
      if (player?.content) {
        event.preventDefault()
        if (!event.repeat) player.toggle()
      }
    }, true)
  }

  return { seed: seedCatalogs, prepareUI }
})()
