const previews = document.querySelectorAll('video')

for (const card of document.querySelectorAll('article')) {
  const title = card.querySelector('h2').textContent
  const video = card.querySelector('video')
  const preview = card.querySelector('.preview')
  const copy = card.querySelector('.copy')
  const status = card.querySelector('.status')
  let timeout

  function notice(message) {
    clearTimeout(timeout)
    status.textContent = message
    timeout = setTimeout(() => { status.textContent = '' }, 3500)
  }

  const link = card.querySelector('.download')
  if (navigator.clipboard?.writeText) {
    fetch(link.href).then(async response => {
      if (!response.ok) return
      const text = await response.text()
      if (JSON.parse(text).format !== 'rainsight-case') return
      copy.hidden = false
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(text)
          notice('Bookmark copied')
        } catch {
          notice('Clipboard unavailable. Download the file instead.')
        }
      })
    }).catch(() => { copy.hidden = true })
  }

  function setPreview(playing) {
    preview.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' preview of ' + title)
    preview.querySelector('use').setAttribute('href', playing ? '#pause' : '#play')
    preview.querySelector('span span').textContent = playing ? 'Pause' : 'Preview'
  }

  if (video.canPlayType('video/mp4')) {
    preview.hidden = false
    preview.addEventListener('click', async () => {
      if (!video.paused) return video.pause()
      for (const other of previews) if (video !== other) other.pause()
      try {
        await video.play()
      } catch (error) {
        if (error.name !== 'AbortError') notice('Preview unavailable. You can still download the bookmark.')
      }
    })
    video.addEventListener('play', () => setPreview(true))
    video.addEventListener('pause', () => setPreview(false))
    // The poster is the bookmark time, even when the preview starts earlier.
    video.addEventListener('ended', () => {
      setPreview(false)
      video.load()
    })
  }
}
