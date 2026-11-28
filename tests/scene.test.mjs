import test from 'node:test'
import assert from 'node:assert/strict'
import { nextScene, wrapIndex } from '../src/scene.js'
test('playing blocks repeated scroll, including opposite direction', () => {
 assert.equal(nextScene(0, 1, true), 0)
 assert.equal(nextScene(1, -1, true), 1)
})
test('scene transitions are bounded and the last step opens works', () => {
 assert.equal(nextScene(0, -1, false), 0)
 assert.equal(nextScene(0, 1, false), 1)
 assert.equal(nextScene(1, 1, false), 2)
 assert.equal(nextScene(2, 1, false), 3)
 assert.equal(nextScene(3, 1, false), 3)
 assert.equal(nextScene(2, -1, false), 1)
})
test('gallery wraps in both directions and handles several rotations', () => {
 assert.equal(wrapIndex(-1,4),3)
 assert.equal(wrapIndex(9,4),1)
 assert.equal(wrapIndex(-9,4),3)
})
