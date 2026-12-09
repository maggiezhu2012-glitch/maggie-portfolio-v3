import test from 'node:test'
import assert from 'node:assert/strict'
import { playWithFallback } from '../src/playback.js'
class Video extends EventTarget {
  paused = false
  play() { return Promise.resolve() }
  pause() { this.paused = true }
}
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
test('a video that never starts releases the page and pauses', async () => {
  const video = new Video(); let failed = 0
  playWithFallback(video, { onStart() {}, onFinish() { failed++ }, timeout: 15, startupTimeout: 15 })
  await wait(35); assert.equal(failed, 1); assert.equal(video.paused, true)
})
test('playback starts only on decoded playing event and recovers from stalls', async () => {
  const video = new Video(); let started = 0, finished = 0
  playWithFallback(video, { onStart() { started++ }, onFinish() { finished++ }, timeout: 15 })
  assert.equal(started, 0); video.dispatchEvent(new Event('playing'))
  await wait(25); assert.equal(started, 1); assert.equal(finished, 0)
  video.dispatchEvent(new Event('waiting')); await wait(30)
  assert.equal(finished, 1); assert.equal(video.paused, true)
})
test('cancellation removes timeout and playback listeners', async () => {
  const video = new Video(); let finished = 0
  const cancel = playWithFallback(video, { onStart() {}, onFinish() { finished++ }, timeout: 15 })
  cancel(); video.dispatchEvent(new Event('ended')); await wait(30)
  assert.equal(finished, 0)
})

test('slow initial loading gets its own deadline instead of skipping an unplayed animation', async () => {
  const video = new Video(); let started = 0, finished = 0
  const cancel = playWithFallback(video, { onStart() { started++ }, onFinish() { finished++ }, timeout: 15, startupTimeout: 90 })
  await wait(35)
  assert.equal(finished, 0, 'initial loading must not use the shorter stall timeout')
  video.dispatchEvent(new Event('playing'))
  assert.equal(started, 1)
  cancel()
})
test('a stalled download does not interrupt video that still has playable data', async () => {
  const video = new Video(); video.readyState = 4; let finished = 0
  const cancel = playWithFallback(video, { onStart() {}, onFinish() { finished++ }, timeout: 15 })
  video.dispatchEvent(new Event('playing'))
  video.dispatchEvent(new Event('stalled'))
  await wait(35)
  assert.equal(finished, 0)
  cancel()
})

test('loading events cannot keep extending the initial startup deadline', async () => {
  const video = new Video(); let finished = 0
  playWithFallback(video, { onStart() {}, onFinish() { finished++ }, startupTimeout: 30 })
  await wait(15); video.dispatchEvent(new Event('waiting'))
  video.dispatchEvent(new Event('stalled'))
  await wait(30)
  assert.equal(finished, 1)
  assert.equal(video.paused, true)
})
