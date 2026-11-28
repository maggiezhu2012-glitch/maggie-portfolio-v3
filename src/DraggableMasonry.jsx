import { assetUrl } from './asset-url'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import items from './explorations.json'
import projects from './projects.json'
import { masonryLayout, moveItem, nearestSlot } from './masonry'

const byId = new Map(items.map(item => [item.id, item]))
const projectById = new Map(projects.map(project => [project.id, project]))
const projectFor = item => item.project || projectById.get(item.projectId)

export default function DraggableMasonry({ onOpen }) {
  const [order, setOrder] = useState(items.map(item => item.id))
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState(null)
  const [announcement, setAnnouncement] = useState('')
  const grid = useRef(null), cards = useRef(new Map()), drag = useRef(null)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const columns = width >= 1000 ? 4 : width >= 700 ? 3 : 2
  const gap = columns > 2 ? 16 : 12
  const layout = useMemo(() => width ? masonryLayout(order.map(id => byId.get(id)), width, columns, gap) : { slots: [], height: 0 }, [order, width, columns, gap])
  const current = useRef({ order, layout })
  current.current = { order, layout }

  useLayoutEffect(() => {
    const element = grid.current
    const measure = () => setWidth(element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    const elements = cards.current
    return () => {
      observer.disconnect()
      elements.forEach(card => gsap.killTweensOf(card))
    }
  }, [])
  useLayoutEffect(() => {
    layout.slots.forEach(slot => {
      if (drag.current?.moved && drag.current.id === slot.id) return
      gsap.to(cards.current.get(slot.id), {
        x: slot.x, y: slot.y, rotation: 0, scale: 1,
        duration: reduced ? 0 : .45, ease: 'power3.out', overwrite: true,
      })
    })
  }, [layout, active, reduced])

  const start = event => {
    if (event.button !== 0) return
    const id = event.target.closest('[data-masonry-id]')?.dataset.masonryId
    if (!id) return
    const element = cards.current.get(id)
    gsap.killTweensOf(element)
    drag.current = {
      id, clientX: event.clientX, clientY: event.clientY, scrollY: window.scrollY,
      x: Number(gsap.getProperty(element, 'x')), y: Number(gsap.getProperty(element, 'y')),
      order: current.current.order, moved: false,
    }
    grid.current.setPointerCapture(event.pointerId)
  }
  const move = event => {
    const held = drag.current
    if (!held) return
    const dx = event.clientX - held.clientX
    const dy = event.clientY - held.clientY + window.scrollY - held.scrollY
    if (!held.moved && Math.hypot(dx, dy) < 6) return
    if (!held.moved) { held.moved = true; setActive(held.id) }
    const slot = current.current.layout.slots.find(slot => slot.id === held.id)
    const x = held.x + dx, y = held.y + dy
    gsap.set(cards.current.get(held.id), { x, y, scale: reduced ? 1 : 1.035, rotation: reduced ? 0 : Math.max(-4, Math.min(4, dx / 70)) })
    const target = nearestSlot({ x: x + slot.width / 2, y: y + slot.height / 2 }, current.current.layout.slots)
    if (target !== held.id) setOrder(previous => moveItem(previous, held.id, target))
  }
  const end = cancelled => {
    const held = drag.current
    if (!held) return
    drag.current = null
    if (cancelled) setOrder(held.order)
    setActive(null)
    const slot = current.current.layout.slots.find(slot => slot.id === held.id)
    gsap.to(cards.current.get(held.id), { x: slot.x, y: slot.y, scale: 1, rotation: 0, duration: reduced ? 0 : .45, ease: 'power3.out', overwrite: true })
    if (held.moved) setAnnouncement(cancelled ? '已取消移动' : '作品排列已更新')
    else if (!cancelled) onOpen(projectFor(byId.get(held.id)))
  }
  const keyboard = (event, id) => {
    if (!event.altKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    const index = order.indexOf(id), target = index + (event.key === 'ArrowRight' ? 1 : -1)
    if (target < 0 || target >= order.length) return
    setOrder(moveItem(order, id, order[target]))
    setAnnouncement(`已移动到第 ${target + 1} 个位置`)
  }
  return <section className="masonry-section" aria-labelledby="masonry-heading">
    <div className="masonry-heading"><h2 id="masonry-heading">更多视觉探索</h2><p id="masonry-instructions">拖动图片，自由排列；点击查看项目。</p></div>
    <div className={`masonry-grid ${active ? 'is-dragging' : ''}`} ref={grid} style={{ height: layout.height }}
      onPointerDown={start} onPointerMove={move} onPointerUp={() => end(false)}
      onPointerCancel={() => end(true)} onLostPointerCapture={() => end(true)}>
      {layout.slots.map(slot => {
        const item = byId.get(slot.id), project = projectFor(item)
        return <button key={item.id} ref={element => { if (element) cards.current.set(item.id, element); else cards.current.delete(item.id) }}
          className={`masonry-card ${active === item.id ? 'is-held' : ''}`} data-masonry-id={item.id}
          style={{ width: slot.width, height: slot.height }}
          aria-label={`查看 ${project.title}，可拖动排列`} aria-describedby="masonry-instructions"
          aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight" onKeyDown={event => keyboard(event, item.id)}
          onClick={event => { if (event.detail === 0) onOpen(project) }}>
          <img src={assetUrl(item.src)} alt={`${project.title} 作品展示`} width={item.width} height={item.height} loading="lazy" decoding="async" draggable="false" />
          <span className="masonry-card-caption">{project.title}<span aria-hidden="true">↗</span></span>
        </button>
      })}
    </div>
    <span className="sr-only" role="status">{announcement}</span>
  </section>
}
