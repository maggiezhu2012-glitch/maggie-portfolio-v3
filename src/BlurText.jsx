import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'

const buildKeyframes = (from, steps) => {
  const keys = new Set([...Object.keys(from), ...steps.flatMap(step => Object.keys(step))])
  return [...keys].reduce((frames, key) => {
    frames[key] = [from[key], ...steps.map(step => step[key])]
    return frames
  }, {})
}

export default function BlurText({
  text = '',
  delay = 38,
  className = '',
  animateBy = 'letters',
  direction = 'bottom',
  threshold = 0.25,
  rootMargin = '0px 0px -8% 0px',
  stepDuration = 0.5,
}) {
  const segments = animateBy === 'words' ? text.split(' ') : text.split('')
  const [inView, setInView] = useState(false)
  const ref = useRef(null)
  const from = useMemo(() => ({
    filter: 'blur(12px)',
    opacity: 0,
    y: direction === 'top' ? -34 : 34,
  }), [direction])
  const to = useMemo(() => [
    { filter: 'blur(4px)', opacity: 0.55, y: direction === 'top' ? 4 : -4 },
    { filter: 'blur(0px)', opacity: 1, y: 0 },
  ], [direction])

  useEffect(() => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true)
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true)
        observer.disconnect()
      }
    }, { threshold, rootMargin })

    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [rootMargin, threshold])

  const keyframes = buildKeyframes(from, to)

  return <p ref={ref} className={className}>
    {segments.map((segment, index) => <motion.span
      className="blur-text-segment"
      key={`${segment}-${index}`}
      initial={from}
      animate={inView ? keyframes : from}
      transition={{
        duration: stepDuration * 2,
        times: [0, 0.55, 1],
        delay: index * delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {segment === ' ' ? '\u00A0' : segment}
    </motion.span>)}
  </p>
}
