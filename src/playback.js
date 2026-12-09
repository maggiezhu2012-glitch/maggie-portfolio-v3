// Keep the static artwork visible until a decoded video frame is playing.
export function playWithFallback(video, { onStart, onFinish, timeout = 6000, startupTimeout = 20000 }) {
  let timer, active = true, started = false
  const clear = () => clearTimeout(timer)
  const cleanup = () => {
    active = false; clear()
    for (const [event, handler] of listeners) video.removeEventListener(event, handler)
  }
  const finish = () => { if (active) { cleanup(); video.pause(); onFinish() } }
  const waiting = () => { if (started) { clear(); timer = setTimeout(finish, timeout) } }
  const stalled = () => { if (video.readyState < 3) waiting() }
  const playing = () => { started = true; clear(); onStart() }
  const listeners = [['playing', playing], ['waiting', waiting], ['stalled', stalled], ['ended', finish], ['error', finish]]
  for (const [event, handler] of listeners) video.addEventListener(event, handler)
  timer = setTimeout(finish, startupTimeout)
  Promise.resolve(video.play()).catch(finish)
  return cleanup
}
