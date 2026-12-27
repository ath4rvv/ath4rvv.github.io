import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { WALLPAPERS, getWallpaperById, getWallpaperTone } from '../data/siteData'
import { applyWallpaperTheme } from '../utils/wallpaperTheme'

const WP_EASE = [0.23, 1, 0.32, 1]

export default function Wallpaper({ mode }) {
  const active = getWallpaperById(mode)
  const activeId = active?.id
  const tone = getWallpaperTone(active)
  const isNight = tone === 'night'
  const isBrightPixelDay = Boolean(active?.pixelArt && !isNight)

  // Mount only active + previously visited wallpapers so large PNGs don't block initial load
  const [loadedIds, setLoadedIds] = useState(() => (activeId ? [activeId] : []))
  if (activeId && !loadedIds.includes(activeId)) {
    setLoadedIds([...loadedIds, activeId])
  }

  useEffect(() => {
    if (active?.src) {
      applyWallpaperTheme(active.src)
    }
  }, [active?.src])

  return (
    <div className="fixed inset-0 z-0 overflow-hidden select-none pointer-events-none bg-[#14123a]">
      {WALLPAPERS.map((wp) => {
        if (!loadedIds.includes(wp.id) && wp.id !== activeId) return null
        const isVisible = wp.id === activeId
        return (
          <motion.div
            key={wp.id}
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: isVisible ? 1 : 0 }}
            transition={{ duration: 0.28, ease: WP_EASE }}
            style={{ backgroundImage: wp.fallbackGradient }}
          >
            <img
              src={wp.src}
              alt=""
              aria-hidden="true"
              draggable={false}
              decoding="async"
              style={{ objectPosition: wp.objectPosition || '50% 50%' }}
              className={`h-full w-full object-cover select-none ${
                wp.pixelArt ? 'wp-pixel-art' : ''
              }`}
            />
          </motion.div>
        )
      })}

      {/* Subtle atmospheric vignette + crisp top Menu Bar contrast scrim for bright skies */}
      <div
        className="absolute inset-0"
        style={{
          background: isNight
            ? 'radial-gradient(ellipse at center, transparent 48%, rgba(6,8,24,0.42) 100%)'
            : isBrightPixelDay
              ? 'linear-gradient(180deg, rgba(10,16,32,0.38) 0%, rgba(10,16,32,0.14) 7%, transparent 20%, transparent 80%, rgba(10,16,32,0.24) 100%)'
              : 'linear-gradient(180deg, rgba(20,14,32,0.22) 0%, transparent 18%, transparent 82%, rgba(16,12,28,0.2) 100%)',
        }}
      />
    </div>
  )
}
