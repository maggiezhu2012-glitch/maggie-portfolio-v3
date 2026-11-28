import { assetUrl } from './asset-url'
import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import projects from './projects.json'
import featuredItems from './featured-items.json'
import { wrapIndex } from './scene'
import { featuredPose } from './featured'

// Explicit slots allow new artwork to replace repeats without changing other project galleries.
const covers = featuredItems.map(item => item.project || projects.find(project => project.id === item.projectId))
const count = covers.length
export default function FeaturedGallery({ onOpen }) {
  const [current, setCurrent] = useState(0)
  const selected = wrapIndex(current, count)
  const stage = useRef(null), cards = useRef([]), position = useRef({ value: 0 })
  const destination = useRef(0), drag = useRef(null), width = useRef(500)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const paint = () => {
    cards.current.forEach((card, index) => {
      if (!card) return
      const pose = featuredPose(index, position.current.value, count, width.current)
      gsap.set(card, { xPercent: -50, yPercent: -50, ...pose })
      card.style.pointerEvents = pose.opacity > .03 ? 'auto' : 'none' 
    })
  }
  const select = index => {
    destination.current = index
    setCurrent(index)
    gsap.to(position.current, { value: index, duration: reduced ? 0 : .75, ease: 'power3.out', overwrite: true, onUpdate: paint })
  }
  const choose = index => {
    const current = Math.round(position.current.value)
    select(current + wrapIndex(index - wrapIndex(current, count) + count / 2, count) - count / 2)
  }
  useLayoutEffect(() => {
    const resize = () => {
      const size = stage.current.clientWidth
      width.current = size < 700 ? size * .68 : Math.min(560, size * .38)
      stage.current.style.setProperty('--featured-width', `${width.current}px`)
      paint()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(stage.current)
    const currentPosition = position.current, elements = cards.current
    return () => { observer.disconnect(); gsap.killTweensOf(currentPosition); elements.forEach(card => gsap.killTweensOf(card)) }
  }, [])
  const start = event => {
    if (event.button !== 0) return
    gsap.killTweensOf(position.current)
    drag.current = { x: event.clientX, position: position.current.value, moved: false, index: event.target.closest('[data-featured-index]')?.dataset.featuredIndex }
    stage.current.setPointerCapture(event.pointerId)
  }
  const move = event => {
    const held = drag.current
    if (!held) return
    const delta = event.clientX - held.x
    if (Math.abs(delta) > 6) held.moved = true
    if (!held.moved) return
    position.current.value = held.position - delta / (width.current * .65)
    paint()
    setCurrent(Math.round(position.current.value))
  }
  const end = cancelled => {
    const held = drag.current
    if (!held) return
    drag.current = null
    if (cancelled || held.moved) select(Math.round(position.current.value))
    else if (held.index !== undefined) {
      if (wrapIndex(Math.round(position.current.value), count) === Number(held.index)) onOpen(covers[selected])
      else choose(Number(held.index))
    }
  }
  const project = covers[selected]
  return <>
    <div className="featured-stage" ref={stage} role="region" aria-label="精选作品立体画廊"
      onPointerDown={start} onPointerMove={move} onPointerUp={() => end(false)} onPointerCancel={() => end(true)} onLostPointerCapture={() => end(true)}
      onKeyDown={event => {
        if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault(); select(destination.current + (event.key === 'ArrowRight' ? 1 : -1))
        }
      }}>
      {Array.from({ length: count }, (_, index) => {
        const item = covers[index], centered = index === wrapIndex(destination.current, count)
        return <button key={index} ref={element => { cards.current[index] = element }} className="featured-card" data-featured-index={index}
          tabIndex={centered ? 0 : -1} aria-label={`${centered ? '查看' : '选择'} ${item.title}`}
          onClick={event => { if (event.detail === 0) { if (centered) onOpen(item); else choose(index) } }}>
          <img src={assetUrl(item.cover)} alt={item.title} style={{ objectFit: item.coverFit || 'cover' }} draggable="false" />
        </button>
      })}
    </div>
    <div className="featured-caption work-caption" aria-live="polite"><div><h3>{project.title}</h3><p>{project.kind}</p></div><button className="text-link" onClick={() => onOpen(project)}>查看项目 ↗</button></div>
    <div className="featured-controls"><button aria-label="上一个项目" onClick={() => select(destination.current - 1)}>←</button><span>{String(selected + 1).padStart(2, '0')} / {String(count).padStart(2, '0')} · 左右拖动切换 · 点击作品查看</span><button aria-label="下一个项目" onClick={() => select(destination.current + 1)}>→</button></div>
  </>
}
