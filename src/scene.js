export const nextScene = (scene, direction, playing) => playing ? scene : Math.max(0, Math.min(3, scene + Math.sign(direction)))
export const wrapIndex = (index, length) => ((index % length) + length) % length
