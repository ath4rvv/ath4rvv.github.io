import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { WALLPAPERS } from '../data/siteData'
import { applyWallpaperTheme } from '../utils/wallpaperTheme'

export default function Wallpaper({ mode }) {
  const active = WALLPAPERS.find((w) => w.id === mode) ?? WALLPAPERS.find((w) => w.id === 'night') ?? WALLPAPERS[0]
  const isNight = active?.id === 'night'

  useEffect(() => {
    if (active?.src) {
      applyWallpaperTheme(active.src)
    }
  }, [active?.src])

  return (
    <div className="fixed inset-0 z-0 overflow-hidden select-none pointer-events-none">
      {WALLPAPERS.map((wp) => {
        const isVisible = wp.id === active?.id
        return (
          <motion.div
            key={wp.id}
            className="absolute inset-0 bg-[#14123a] bg-cover bg-center"
            initial={false}
            animate={{ opacity: isVisible ? 1 : 0, scale: isVisible ? 1 : 1.03 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundImage: `url('${wp.src}'), ${wp.fallbackGradient}`,
              backgroundPosition: wp.position || '50% 50%',
            }}
          />
        )
      })}

      {/* Subtle atmospheric vignette for legibility */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: isNight
            ? 'radial-gradient(ellipse at center, transparent 48%, rgba(6,8,24,0.42) 100%)'
            : 'linear-gradient(180deg, rgba(20,14,32,0.16) 0%, transparent 18%, transparent 82%, rgba(16,12,28,0.2) 100%)',
        }}
      />
    </div>
  )
}
