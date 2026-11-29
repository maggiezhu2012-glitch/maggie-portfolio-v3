// Keep the static artwork visible until a decoded video frame is playing.
export function playWithFallback(video, { onStart, onFinish, timeout = 6000 }) {
  let timer, active = true
  const clear = () => clearTimeout(timer)
  const cleanup = () => {
    active = false; clear()
    for (const [event, handler] of listeners) video.removeEventListener(event, handler)
  }
  const finish = () => { if (active) { cleanup(); video.pause(); onFinish() } }
  const waiting = () => { clear(); timer = setTimeout(finish, timeout) }
  const playing = () => { clear(); onStart() }
  const listeners = [['playing', playing], ['waiting', waiting], ['stalled', waiting], ['ended', finish], ['error', finish]]
  for (const [event, handler] of listeners) video.addEventListener(event, handler)
  waiting()
  Promise.resolve(video.play()).catch(finish)
  return cleanup
}
