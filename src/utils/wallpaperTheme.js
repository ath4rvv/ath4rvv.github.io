// Lightweight wallpaper-adaptive Liquid Glass theme sampler.
// Draws the active wallpaper once onto a 32x18 offscreen canvas (cached by URL)
// and updates CSS variables on :root so glass surfaces harmonize with ANY photo.

const SAMPLE_W = 32
const SAMPLE_H = 18
const themeCache = new Map()
const preloadedUrls = new Set()

export function preloadWallpaper(src) {
  if (typeof window === 'undefined' || !src || preloadedUrls.has(src)) return
  preloadedUrls.add(src)
  const img = new Image()
  img.decoding = 'async'
  img.src = src
}

function averageZone(data, x0, x1, y0, y1) {
  let r = 0
  let g = 0
  let b = 0
  let count = 0
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const idx = (y * SAMPLE_W + x) * 4
      r += data[idx]
      g += data[idx + 1]
      b += data[idx + 2]
      count += 1
    }
  }
  if (count === 0) return { r: 24, g: 20, b: 32, lum: 0.1 }
  r = Math.round(r / count)
  g = Math.round(g / count)
  b = Math.round(b / count)
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return { r, g, b, lum }
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function buildThemeVars(data) {
  // 1. Top strip (y: 0..2) -> Menu Bar tint ensuring crisp white ink contrast
  const top = averageZone(data, 0, SAMPLE_W, 0, 2)
  const menuDarken = top.lum > 0.6 ? 0.34 : top.lum > 0.38 ? 0.44 : 0.56
  const mr = Math.round(top.r * menuDarken)
  const mg = Math.round(top.g * menuDarken)
  const mb = Math.round(top.b * menuDarken)
  const menuAlpha = clamp(0.46 + top.lum * 0.28, 0.46, 0.72).toFixed(2)

  // 2. Top-left zone (x: 0..10, y: 2..9) -> Bio Card glow & legible white text
  const bio = averageZone(data, 0, 10, 2, 9)
  const bioScale = bio.lum > 0.55 ? 0.32 : bio.lum > 0.35 ? 0.42 : 0.52
  const br = Math.round(bio.r * bioScale)
  const bg = Math.round(bio.g * bioScale)
  const bb = Math.round(bio.b * bioScale)
  const bioAlpha = clamp(0.38 + bio.lum * 0.28, 0.36, 0.66).toFixed(2)
  const bioBorderAlpha = clamp(0.24 + (1 - bio.lum) * 0.14, 0.18, 0.42).toFixed(2)

  // 3. Bottom strip (y: 14..18) -> Dock tray balanced against bottom edge
  const bot = averageZone(data, 0, SAMPLE_W, 14, SAMPLE_H)
  const dockMix = bot.lum > 0.55 ? 0.88 : 0.78
  const dr = Math.round(bot.r * 0.35 + 220 * dockMix * 0.65)
  const dg = Math.round(bot.g * 0.35 + 218 * dockMix * 0.65)
  const db = Math.round(bot.b * 0.35 + 224 * dockMix * 0.65)
  const dockAlpha = clamp(0.42 + (1 - bot.lum) * 0.16, 0.42, 0.58).toFixed(2)

  // 4. Overall accent tint for subtle glass harmony
  const full = averageZone(data, 0, SAMPLE_W, 0, SAMPLE_H)

  return {
    '--wp-menu-bg': `rgba(${mr}, ${mg}, ${mb}, ${menuAlpha})`,
    '--wp-bio-bg': `linear-gradient(145deg, rgba(${br}, ${bg}, ${bb}, ${bioAlpha}) 0%, rgba(${Math.max(0, br - 10)}, ${Math.max(0, bg - 10)}, ${Math.max(0, bb - 10)}, ${Math.min(0.76, Number(bioAlpha) + 0.08).toFixed(2)}) 100%)`,
    '--wp-bio-border': `rgba(255, 255, 255, ${bioBorderAlpha})`,
    '--wp-dock-bg': `rgba(${dr}, ${dg}, ${db}, ${dockAlpha})`,
    '--wp-dock-border': `rgba(255, 255, 255, ${clamp(0.38 + (1 - bot.lum) * 0.14, 0.34, 0.52).toFixed(2)})`,
    '--wp-accent-tint': `rgba(${full.r}, ${full.g}, ${full.b}, 0.12)`,
  }
}

function applyVars(vars) {
  if (typeof document === 'undefined' || !vars) return
  const root = document.documentElement
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v))
}

export function applyWallpaperTheme(src) {
  if (typeof window === 'undefined' || !src) return
  if (themeCache.has(src)) {
    applyVars(themeCache.get(src))
    return
  }

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.decoding = 'async'
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas')
      canvas.width = SAMPLE_W
      canvas.height = SAMPLE_H
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return
      ctx.drawImage(img, 0, 0, SAMPLE_W, SAMPLE_H)
      const { data } = ctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H)
      const vars = buildThemeVars(data)
      themeCache.set(src, vars)
      applyVars(vars)
    } catch {
      // Safe fallback: leave CSS defaults untouched if canvas is tainted
    }
  }
  img.src = src
}
