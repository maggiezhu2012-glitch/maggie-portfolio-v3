export function masonryLayout(items, containerWidth, columns, gap) {
  const width = (containerWidth - gap * (columns - 1)) / columns
  const heights = Array(columns).fill(0)
  const slots = items.map(item => {
    const column = heights.indexOf(Math.min(...heights))
    const height = width / item.ratio
    const slot = { id: item.id, x: column * (width + gap), y: heights[column], width, height }
    heights[column] += height + gap
    return slot
  })
  return { slots, width, height: Math.max(...heights) - gap }
}

export function moveItem(order, from, to) {
  const result = [...order]
  result.splice(result.indexOf(from), 1)
  result.splice(order.indexOf(to), 0, from)
  return result
}

export function nearestSlot(point, slots) {
  return slots.reduce((best, slot) => {
    const distance = Math.hypot(point.x - slot.x - slot.width / 2, point.y - slot.y - slot.height / 2)
    return distance < best.distance ? { id: slot.id, distance } : best
  }, { id: slots[0].id, distance: Infinity }).id
}
