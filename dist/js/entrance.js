// Play the rendered stage immediately in the selection gesture, while the
// interactive rig loads. The two views share replay and never draw together.
export function entrance(el, prefs, modal) {
  const video = document.createElement('video')
  video.setAttribute('aria-label', 'Smudge paints a koi on the bridge at dusk')
  video.playsInline = true
  video.preload = 'auto'
  video.poster = 'models/quay-v11.jpg'
  video.src = 'models/last-ferry-v11.mp4'
  el.append(video)
  let active = true, disposed = false, actor, failed = false, attempt = 0
  let localURL, localCopy
  const release = new AbortController()
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches

  function sound() {
    video.muted = !prefs.on || prefs.sfx === 0
    video.volume = prefs.sfx / 100
  }
  function inspect() {
    if (!active || disposed) return
    active = false
    ++attempt
    video.pause()
    video.hidden = true
    el.classList.remove('river')
    actor?.settle()
  }
  function fallback() {
    if (disposed) return
    failed = true
    inspect()
  }
  function sync() {
    const ticket = ++attempt
    if (!active || disposed || still || document.hidden || !modal.hidden) {
      video.pause()
      return
    }
    video.play().catch(async err => {
      if (ticket !== attempt || err.name === 'AbortError') return
      // Some mobile browsers allow autoplay only without audio.
      if (!video.muted && err.name === 'NotAllowedError') {
        video.muted = true
        try { await video.play(); return } catch {}
      }
      if (ticket === attempt) fallback()
    })
  }
  function replay() {
    if (failed) { actor?.replay(); return }
    active = true
    still = false
    el.classList.add('river')
    video.hidden = false
    video.currentTime = 0
    sound()
    sync()
  }
  video.onerror = fallback
  // Basic static servers can report no seekable range, even at the end
  // of a complete transfer. Cache a seekable copy for the idle loop there.
  function canLoop() {
    const ranges = video.seekable
    if (!ranges) return true
    for (let i=0;i<ranges.length;i++){
      if (ranges.start(i)<=8 && ranges.end(i)>8) return true
    }
    return false
  }
  function cacheLoop() {
    if (localCopy || disposed || localURL) return
    localCopy = fetch(video.src, {signal: release.signal, cache:'force-cache'})
      .then(r => r.ok ? r.blob() : null)
      .then(blob => {
        if (blob && !disposed) localURL = URL.createObjectURL(blob)
      }).catch(()=>{})
  }
  video.ontimeupdate = () => {
    if (video.currentTime>6 && !canLoop()) cacheLoop()
  }
  video.onended = async () => {
    if (active && !disposed) {
      if (!canLoop() && !video.src.startsWith('blob:')) {
        const ticket = attempt
        cacheLoop()
        await localCopy
        if (disposed || !active || attempt!==ticket) return
        if (!localURL) { inspect(); return }
        video.src = localURL
      }
      // Frame 193 is a closed pose with a keyframe at exactly eight seconds.
      video.currentTime = 8
      sync()
    }
  }
  el.classList.add('river')
  document.addEventListener('visibilitychange', sync)
  sound()
  sync()
  return {
    replay, sound, sync,
    attach(create) {
      actor = create({suspended: () => active, interact: inspect})
      if (!active) actor.settle()
    },
    dispose() {
      disposed = true
      ++attempt
      document.removeEventListener('visibilitychange', sync)
      actor?.dispose()
      release.abort()
      video.ontimeupdate = video.onended = video.onerror = null
      video.pause()
      video.removeAttribute('src')
      video.load()
      video.remove()
      if (localURL) URL.revokeObjectURL(localURL)
      el.classList.remove('river')
    }
  }
}
