import test from 'node:test'
import assert from 'node:assert/strict'
import { assetUrl } from '../src/asset-url.js'

test('portfolio media and resume URLs support the independent GitHub Pages path', () => {
  assert.equal(assetUrl('/portfolio/opening.png', '/'), '/portfolio/opening.png')
  assert.equal(assetUrl('/portfolio/intro.mp4?v=latest', '/maggie-portfolio-v3/'), '/maggie-portfolio-v3/portfolio/intro.mp4?v=latest')
  assert.equal(assetUrl('/portfolio/zhu-hairong-resume.pdf?v=latest', '/maggie-portfolio-v3/'), '/maggie-portfolio-v3/portfolio/zhu-hairong-resume.pdf?v=latest')
})
