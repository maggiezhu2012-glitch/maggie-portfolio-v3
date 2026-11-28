import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'motion/react'
import './ScrollVelocity.css'

function useElementWidth(ref) {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const updateWidth = () => ref.current && setWidth(ref.current.offsetWidth)
    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [ref])
  return width
}

function VelocityText({ children, baseVelocity, className, damping, stiffness, numCopies, velocityMapping }) {
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { damping, stiffness })
  const velocityFactor = useTransform(smoothVelocity, velocityMapping.input, velocityMapping.output, { clamp: false })
  const copyRef = useRef(null)
  const copyWidth = useElementWidth(copyRef)
  const directionFactor = useRef(1)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const x = useTransform(baseX, value => {
    if (!copyWidth) return '0px'
    const wrapped = ((((value + copyWidth) % copyWidth) + copyWidth) % copyWidth) - copyWidth
    return `${wrapped}px`
  })

  useAnimationFrame((_, delta) => {
    if (reduceMotion) return
    const velocity = velocityFactor.get()
    if (velocity < 0) directionFactor.current = -1
    if (velocity > 0) directionFactor.current = 1
    const moveBy = directionFactor.current * baseVelocity * delta / 1000
    baseX.set(baseX.get() + moveBy + directionFactor.current * moveBy * velocity)
  })

  return <div className="velocity-parallax">
    <motion.div className="velocity-scroller" style={{ x }}>
      {Array.from({ length: numCopies }, (_, index) => <span className={className} key={index} ref={index === 0 ? copyRef : null}>{children}&nbsp;</span>)}
    </motion.div>
  </div>
}

export default function ScrollVelocity({ texts = [], velocity = 46, className = '', damping = 54, stiffness = 260, numCopies = 6, velocityMapping = { input: [0, 1000], output: [0, 4] } }) {
  return <section className="velocity-section" aria-label="Design principles">
    {texts.map((text, index) => <VelocityText key={text} className={className} baseVelocity={index % 2 ? -velocity : velocity} damping={damping} stiffness={stiffness} numCopies={numCopies} velocityMapping={velocityMapping}>{text}</VelocityText>)}
  </section>
}
