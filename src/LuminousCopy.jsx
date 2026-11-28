import { useEffect, useRef } from 'react'

// A native spotlight treatment; no React Bits Pro source or dependencies are used.
export default function LuminousCopy({ children, className, active, ...props }) {
  const ref = useRef(null), pointer = useRef(null)
  useEffect(() => {
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const element = ref.current
    let frame, x = element.clientWidth / 2, y = element.clientHeight / 2
    const render = time => {
      const width = element.clientWidth, height = element.clientHeight
      const target = pointer.current || {
        x: width * (.5 + Math.sin(time / 2900) * .42),
        y: height * (.5 + Math.sin(time / 4100 + 1) * .4),
      }
      x += (target.x - x) * .07; y += (target.y - y) * .07
      element.style.setProperty('--light-x', `${x}px`)
      element.style.setProperty('--light-y', `${y}px`)
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)
    return () => cancelAnimationFrame(frame)
  }, [active])
  return <div {...props} ref={ref} className={`${className} luminous-copy`}
    onPointerMove={event => {
      const rect = event.currentTarget.getBoundingClientRect()
      pointer.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }} onPointerLeave={() => { pointer.current = null }}>
    {children}
    <div className="luminous-overlay" aria-hidden="true">{children}</div>
  </div>
}
