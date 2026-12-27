import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Wifi,
  Focus,
  Sun,
  Moon,
  Volume1,
  Volume2,
  VolumeX,
  Monitor,
  BatteryCharging,
  Wind,
  Check,
} from 'lucide-react'
import { SITE_PROFILE, WALLPAPERS, EASTER_EGG_TOASTS } from '../data/siteData'
import { preloadWallpaper } from '../utils/wallpaperTheme'

function SliderCard({ icon: Icon, label, value, min = 0, max = 100, onChange, note }) {
  const trackRef = useRef(null)
  const draggingRef = useRef(false)
  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)))
  const percent = ratio * 100

  const updateFromClientX = (clientX) => {
    const el = trackRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    // Match 24px thumb inset so thumb center glides smoothly inside trough edges
    const pad = 12
    const usable = Math.max(1, rect.width - pad * 2)
    const nextRatio = Math.max(0, Math.min(1, (clientX - rect.left - pad) / usable))
    const nextVal = Math.round(min + nextRatio * (max - min))
    onChange(nextVal)
  }

  return (
    <div className="os-tile rounded-[12px] p-2.5">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11.5px] font-semibold tracking-tight opacity-90">{label}</span>
        <span className="text-[11px] font-medium tabular-nums opacity-60">{value}%</span>
      </div>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={(e) => {
          e.preventDefault()
          draggingRef.current = true
          e.currentTarget.setPointerCapture?.(e.pointerId)
          updateFromClientX(e.clientX)
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return
          updateFromClientX(e.clientX)
        }}
        onPointerUp={() => {
          draggingRef.current = false
        }}
        onPointerCancel={() => {
          draggingRef.current = false
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault()
            onChange(Math.min(max, value + 5))
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault()
            onChange(Math.max(min, value - 5))
          }
        }}
        className="relative h-[24px] w-full rounded-full overflow-hidden bg-black/[0.12] dark:bg-black/40 shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.12)] cursor-pointer touch-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff]"
      >
        {/* Pure white filled pill track */}
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-white"
          style={{
            width: `calc(${ratio} * (100% - 24px) + 24px)`,
          }}
        />
        {/* Recessed left icon */}
        <Icon className="relative z-10 ml-[6px] mt-[5px] h-3.5 w-3.5 pointer-events-none text-zinc-700" />
        {/* Round thumb seamlessly flush with fill edge */}
        <div
          className="pointer-events-none absolute top-[1px] z-20 h-[22px] w-[22px] rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.22),0_0_0_0.5px_rgba(0,0,0,0.06)]"
          style={{
            left: `calc(${ratio} * (100% - 24px) + 1px)`,
          }}
        />
        <span className="sr-only">{Math.round(percent)}%</span>
      </div>

      {note && <p className="mt-1.5 text-[10.5px] opacity-60 leading-snug">{note}</p>}
    </div>
  )
}

export default function ControlCenter({
  appearance,
  onToggleAppearance,
  wallpaperMode,
  onSelectWallpaper,
  onToggleWallpaper,
  reduceMotion,
  onToggleReduceMotion,
  brightness,
  onBrightnessChange,
  volume,
  onVolumeChange,
  onShowToast,
}) {
  const [wifiOn, setWifiOn] = useState(true)
  const [focusOn, setFocusOn] = useState(false)
  const maxVolFiredRef = useRef(volume >= 100)

  useEffect(() => {
    WALLPAPERS.forEach((wp) => preloadWallpaper(wp.src))
  }, [])

  const handleVolume = (val) => {
    onVolumeChange(val)
    if (val === 100 && !maxVolFiredRef.current) {
      maxVolFiredRef.current = true
      onShowToast?.(EASTER_EGG_TOASTS.maxVolumeToast)
    } else if (val < 100) {
      maxVolFiredRef.current = false
    }
  }

  const isDark = appearance === 'dark'
  const VolumeIcon = volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.96 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="os-popover pointer-events-auto fixed top-[32px] right-2 z-[62] w-[316px] p-2.5 select-none space-y-2"
    >
      {/* Top 2×2 Grid: Wi-Fi/Focus (left tall) + Appearance/Reduce Motion (right stacked) */}
      <div className="grid grid-cols-2 gap-2">
        <div className="os-tile rounded-[12px] p-2 space-y-2">
          <button
            type="button"
            onClick={() => setWifiOn((v) => !v)}
            className="w-full flex items-center gap-2 text-left cursor-pointer"
          >
            <div
              className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                wifiOn ? 'bg-[#007aff] text-white' : 'bg-black/10 dark:bg-white/15 opacity-70'
              }`}
            >
              <Wifi className="h-3.5 w-3.5" />
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-[12px] font-semibold">Wi-Fi</div>
              <div className="text-[10.5px] opacity-60 truncate">
                {wifiOn ? SITE_PROFILE.wifiName : 'Off'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setFocusOn((v) => !v)}
            className="w-full flex items-center gap-2 text-left cursor-pointer"
          >
            <div
              className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                focusOn ? 'bg-indigo-500 text-white' : 'bg-black/10 dark:bg-white/15 opacity-70'
              }`}
            >
              <Focus className="h-3.5 w-3.5" />
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-[12px] font-semibold">Focus</div>
              <div className="text-[10.5px] opacity-60">{focusOn ? 'On' : 'Off'}</div>
            </div>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onToggleAppearance}
            className="os-tile flex-1 rounded-[12px] px-2.5 py-2 flex items-center gap-2 text-left transition-transform active:scale-[0.98] cursor-pointer"
          >
            <div
              className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                isDark ? 'bg-indigo-500 text-white' : 'bg-amber-400 text-zinc-900'
              }`}
            >
              {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </div>
            <div className="leading-tight">
              <div className="text-[11.5px] font-semibold">Appearance</div>
              <div className="text-[10px] opacity-60">{isDark ? 'Dark' : 'Light'}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleReduceMotion}
            className="os-tile flex-1 rounded-[12px] px-2.5 py-2 flex items-center gap-2 text-left transition-transform active:scale-[0.98] cursor-pointer"
          >
            <div
              className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                reduceMotion ? 'bg-emerald-500 text-white' : 'bg-black/10 dark:bg-white/15 opacity-75'
              }`}
            >
              <Wind className="h-3.5 w-3.5" />
            </div>
            <div className="leading-tight">
              <div className="text-[11.5px] font-semibold">Reduce Motion</div>
              <div className="text-[10px] opacity-60">{reduceMotion ? 'On' : 'Off'}</div>
            </div>
          </button>
        </div>
      </div>

      {/* Full-width Display Brightness Slider */}
      <SliderCard
        icon={Monitor}
        label="Display"
        value={brightness}
        min={35}
        max={100}
        onChange={onBrightnessChange}
      />

      {/* Full-width Sound Slider */}
      <SliderCard
        icon={VolumeIcon}
        label="Sound"
        value={volume}
        min={0}
        max={100}
        onChange={handleVolume}
        note={SITE_PROFILE.soundNote}
      />

      {/* Compact macOS Sequoia Wallpaper 16:9 Thumbnail Picker */}
      <div className="os-tile rounded-[12px] p-2.5 space-y-2">
        <span className="text-[11.5px] font-semibold tracking-tight opacity-90 block">Wallpaper</span>
        <div className="grid grid-cols-2 gap-1.5">
          {WALLPAPERS.map((wp) => {
            const selected = wallpaperMode === wp.id
            return (
              <button
                key={wp.id}
                type="button"
                aria-pressed={selected}
                onMouseEnter={() => preloadWallpaper(wp.src)}
                onFocus={() => preloadWallpaper(wp.src)}
                onClick={() => {
                  if (onSelectWallpaper) onSelectWallpaper(wp.id)
                  else if (!selected) onToggleWallpaper?.()
                }}
                className={`group relative aspect-video rounded-[7px] overflow-hidden cursor-pointer transition-[box-shadow,transform] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff] ${
                  selected
                    ? 'ring-2 ring-[#007aff] shadow-[0_2px_8px_rgba(0,122,255,0.28)]'
                    : 'ring-1 ring-black/10 dark:ring-white/15 hover:ring-black/25 dark:hover:ring-white/30'
                }`}
              >
                <img
                  src={wp.src}
                  alt={wp.label}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: wp.position || '50% 50%' }}
                  className={`h-full w-full object-cover ${wp.pixelArt ? 'wp-pixel-art' : ''}`}
                />
                <div className="absolute inset-x-0 bottom-0 px-1.5 py-1 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex items-center justify-between gap-1">
                  <span className="text-[9.5px] font-semibold text-white leading-none truncate">
                    {wp.label}
                  </span>
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full bg-[#007aff] text-white inline-flex items-center justify-center shrink-0"
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Full-width Battery Tile */}
      <div className="os-tile rounded-[12px] px-2.5 py-2 flex items-center gap-2.5">
        <div className="h-7 w-7 rounded-full bg-emerald-500/90 text-white flex items-center justify-center shrink-0">
          <BatteryCharging className="h-3.5 w-3.5" />
        </div>
        <div className="leading-tight min-w-0">
          <div className="text-[11.5px] font-semibold">Battery · 100%</div>
          <div className="text-[10.5px] opacity-60 leading-tight">{SITE_PROFILE.batteryNote}</div>
        </div>
      </div>
    </motion.div>
  )
}
