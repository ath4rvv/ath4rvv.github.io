import { useCallback, useEffect, useRef, useState } from 'react'

const RANSOM_FONTS = [
  { fontFamily: '"Unbounded", var(--sfd)', fontWeight: 800, fontStyle: 'normal' },
  { fontFamily: '"Instrument Serif", Georgia, serif', fontWeight: 400, fontStyle: 'italic' },
  { fontFamily: '"JetBrains Mono", ui-monospace, monospace', fontWeight: 600, fontStyle: 'normal' },
  { fontFamily: '"Inter", -apple-system, sans-serif', fontWeight: 800, fontStyle: 'normal' },
  { fontFamily: 'Georgia, serif', fontWeight: 700, fontStyle: 'italic' },
]

const BURST_FRAMES = 7
const FRAME_MS = 85

function pickFrameStyles(length, tick) {
  return Array.from({ length }, (_, idx) => {
    const seed = (tick * 31 + idx * 17 + length * 7) % 100
    const font = RANSOM_FONTS[(tick + idx * 2) % RANSOM_FONTS.length]
    const scale = 0.88 + ((seed % 29) / 100) // 0.88 .. 1.16
    const rotate = ((seed * 3) % 17) - 8 // -8deg .. +8deg
    const y = (seed % 5) - 2 // -2px .. +2px
    return {
      ...font,
      transform: `translate3d(0, ${y}px, 0) rotate(${rotate}deg) scale(${scale.toFixed(2)})`,
    }
  })
}

export default function BrandWordmark({ text, className = '', hoverKey = null }) {
  const [styles, setStyles] = useState(null)
  const timerRef = useRef(null)
  const hoveringRef = useRef(false)
  const prevHoverKeyRef = useRef(hoverKey)

  const clearBurst = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startBurst = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    clearBurst()
    let tick = 1
    setStyles(pickFrameStyles(text.length, tick))
    timerRef.current = setInterval(() => {
      tick += 1
      if (tick > BURST_FRAMES) {
        clearBurst()
        setStyles(null)
        return
      }
      setStyles(pickFrameStyles(text.length, tick))
    }, FRAME_MS)
  }, [clearBurst, text.length])

  useEffect(() => {
    if (hoverKey === null) return
    if (hoverKey === prevHoverKeyRef.current) return
    prevHoverKeyRef.current = hoverKey
    if (hoverKey > 0) {
      const id = requestAnimationFrame(() => startBurst())
      return () => cancelAnimationFrame(id)
    }
    clearBurst()
    const id = requestAnimationFrame(() => setStyles(null))
    return () => cancelAnimationFrame(id)
  }, [hoverKey, clearBurst, startBurst])

  useEffect(() => () => clearBurst(), [clearBurst])

  const handleEnter = () => {
    if (hoverKey !== null || hoveringRef.current) return
    hoveringRef.current = true
    startBurst()
  }

  const handleLeave = () => {
    if (hoverKey !== null) return
    hoveringRef.current = false
    clearBurst()
    setStyles(null)
  }

  return (
    <span
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`relative inline-flex items-center justify-center whitespace-nowrap select-none ${className}`}
    >
      {/* Invisible resting spacer locks exact width/height so neighbors never shift */}
      <span className="invisible pointer-events-none" aria-hidden="true">
        {text}
      </span>
      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {text.split('').map((ch, idx) => (
          <span
            key={idx}
            style={styles ? styles[idx] : undefined}
            className="inline-block will-change-transform"
          >
            {ch}
          </span>
        ))}
      </span>
    </span>
  )
}
