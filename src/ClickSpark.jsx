import { useCallback, useEffect, useRef } from 'react'

export default function ClickSpark({ children, sparkColor = '#b7dc3a', sparkSize = 12, sparkRadius = 22, sparkCount = 8, duration = 420 }) {
  const canvasRef = useRef(null)
  const sparksRef = useRef([])
  const animationRef = useRef(null)
  const reducedMotionRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!canvas) return
    const updateMotion = () => { reducedMotionRef.current = media.matches }
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * ratio
      canvas.height = window.innerHeight * ratio
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      canvas.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    updateMotion()
    resize()
    media.addEventListener('change', updateMotion)
    window.addEventListener('resize', resize)
    return () => {
      media.removeEventListener('change', updateMotion)
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationRef.current)
    }
  }, [])

  const draw = useCallback(timestamp => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    context.clearRect(0, 0, window.innerWidth, window.innerHeight)
    sparksRef.current = sparksRef.current.filter(spark => {
      const progress = (timestamp - spark.startTime) / duration
      if (progress >= 1) return false
      const eased = progress * (2 - progress)
      const distance = eased * sparkRadius
      const lineLength = sparkSize * (1 - eased)
      const x1 = spark.x + distance * Math.cos(spark.angle)
      const y1 = spark.y + distance * Math.sin(spark.angle)
      const x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle)
      const y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle)
      context.globalAlpha = 1 - progress
      context.strokeStyle = sparkColor
      context.lineWidth = 2
      context.lineCap = 'round'
      context.beginPath()
      context.moveTo(x1, y1)
      context.lineTo(x2, y2)
      context.stroke()
      return true
    })
    context.globalAlpha = 1
    animationRef.current = sparksRef.current.length ? requestAnimationFrame(draw) : null
  }, [duration, sparkColor, sparkRadius, sparkSize])

  const handleClick = event => {
    if (reducedMotionRef.current) return
    const now = performance.now()
    sparksRef.current.push(...Array.from({ length: sparkCount }, (_, index) => ({
      x: event.clientX,
      y: event.clientY,
      angle: (Math.PI * 2 * index) / sparkCount,
      startTime: now,
    })))
    if (!animationRef.current) animationRef.current = requestAnimationFrame(draw)
  }

  return <div className="click-spark-root" onClick={handleClick}>
    <canvas className="click-spark-canvas" ref={canvasRef} aria-hidden="true" />
    {children}
  </div>
}
