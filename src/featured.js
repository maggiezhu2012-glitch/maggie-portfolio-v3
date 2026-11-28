import { wrapIndex } from './scene.js'

export function featuredPose(index, position, count, width) {
  const offset = wrapIndex(index - position + count / 2, count) - count / 2
  const distance = Math.abs(offset)
  const stops = [0, .66, .91, 1.1, 1.24, 1.36, 1.46]
  const at = Math.min(5, Math.floor(distance)), fraction = distance - at
  return {
    x: (stops[at] + (stops[at + 1] - stops[at]) * fraction) * width * Math.sign(offset),
    scale: distance < 1 ? 1 - distance * .32 : Math.max(.3, .68 - (distance - 1) * .09),
    opacity: distance <= 2 ? 1 : Math.max(0, 1 - (distance - 2) / 3.5),
    rotationY: Math.sign(offset) * Math.min(58, distance * 58),
    zIndex: Math.round(100 - distance * 10),
  }
}
