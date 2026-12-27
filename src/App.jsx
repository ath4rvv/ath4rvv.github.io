import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import Wallpaper from './components/Wallpaper'
import MenuBar from './components/MenuBar'
import Dock from './components/Dock'
import MacWindow from './components/MacWindow'
import AppErrorBoundary from './components/AppErrorBoundary'
import MobileHome from './components/MobileHome'
import { LockScreen, SpotlightModal, NotificationCenter } from './components/Overlays'
import { FolderIcon, TextFileIcon, SkillsIcon } from './components/AppIcons'
import {
  FinderApp,
  SafariApp,
  ProjectsApp,
  TerminalApp,
  NotesApp,
  MusicApp,
  RemindersApp,
  MailApp,
  TrashApp,
  AboutApp,
  AboutSingleApp,
  SettingsApp,
} from './components/AppContent'
import {
  SITE_PROFILE,
  WALLPAPERS,
  DEFAULT_WALLPAPER_ID,
  getWallpaperById,
  getWallpaperTone,
  APP_ABOUT,
  DESKTOP_ICONS_CONFIG,
  TERMINAL_CONFIG,
  EASTER_EGG_TOASTS,
  NOTES_FOLDERS,
  slugify,
  findNoteBySlug,
} from './data/siteData'
import { preloadWallpaper } from './utils/wallpaperTheme'

function clampRectToViewport(r, vw, vh) {
  const minTop = 28
  const maxTop = Math.max(minTop, vh - 90)
  const w = Math.min(r.w, Math.max(320, vw))
  const h = Math.min(r.h, Math.max(220, vh - minTop))
  const x = Math.max(0, Math.min(Math.max(0, vw - 160), r.x))
  const y = Math.max(minTop, Math.min(maxTop, r.y))
  return { x, y, w, h }
}

function computeInitialRects(vw, vh) {
  // Keep right desktop icons (120px) and bottom Dock (86px) comfortably clear on 1200–1440px screens
  const topBar = 26
  const dockClear = 86
  const rightIconClear = vw >= 1100 ? 124 : 16
  const leftBioClear = vw >= 1200 ? 366 : 16
  const availW = Math.max(320, vw - rightIconClear - 24)
  const availH = Math.max(260, vh - topBar - dockClear)

  const place = (w, h, offsetX = 0, offsetY = 0, clearBio = false) => {
    const minX = clearBio ? leftBioClear : 16
    const maxW = clearBio && vw >= 1200 ? Math.max(520, vw - minX - rightIconClear - 12) : availW
    const rw = Math.min(w, maxW)
    const rh = Math.min(h, availH - 18)
    const maxX = Math.max(minX, vw - rightIconClear - rw)
    const x = Math.max(minX, Math.min(maxX, Math.round((vw - rw) / 2 + offsetX)))
    const y = Math.max(topBar + 16, Math.min(vh - dockClear - rh, Math.round(topBar + (availH - rh) / 2 + offsetY)))
    return { x, y, w: rw, h: rh }
  }

  return {
    finder: place(820, 520, 48, -4, true),
    safari: place(1020, 600, -6, -4),
    projects: place(880, 600, 14, -4),
    terminal: place(740, 470, 12, 6),
    notes: place(940, 580, -8, -4),
    music: place(900, 580, -10, -4),
    reminders: place(860, 560, 12, 2),
    mail: place(660, 450, -16, 4),
    trash: place(540, 340, 28, 12),
    about: place(316, 404, 0, -12),
    aboutApp: place(292, 294, 0, -12),
    settings: place(720, 500, 0, -4),
  }
}

const APP_META = {
  finder: { title: 'Finder', customChrome: true, minWidth: 520, minHeight: 340 },
  safari: { title: 'Safari', customChrome: true, alwaysLight: true, minWidth: 420, minHeight: 320 },
  projects: { title: 'Projects', alwaysLight: true, minWidth: 420, minHeight: 320 },
  terminal: { title: TERMINAL_CONFIG.windowTitle, terminalChrome: true, alwaysDark: true, minWidth: 420, minHeight: 280 },
  notes: { title: 'Notes', customChrome: true, alwaysLight: true, minWidth: 360, minHeight: 300 },
  music: { title: 'Music', customChrome: true, alwaysLight: true, minWidth: 460, minHeight: 340 },
  reminders: { title: 'Reminders', customChrome: true, alwaysLight: true, minWidth: 420, minHeight: 300 },
  mail: { title: 'Mail — Say hi', customChrome: true, alwaysLight: true, minWidth: 420, minHeight: 360 },
  trash: { title: 'Trash', customChrome: true, darkChrome: true, alwaysDark: true, minWidth: 400, minHeight: 260 },
  about: { title: `About ${SITE_PROFILE.fullName}`, fixedSize: true, customChrome: true, glassModal: true, alwaysDark: true },
  aboutApp: { title: 'About', fixedSize: true, customChrome: true, glassModal: true, alwaysDark: true },
  settings: { title: 'System Settings', customChrome: true, minWidth: 460, minHeight: 320 },
}

const INITIAL_STATES = {
  finder: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  safari: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  projects: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  terminal: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  notes: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  music: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  reminders: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  mail: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  trash: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  about: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  aboutApp: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
  settings: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1 },
}

const DESKTOP_ICON_MAP = {
  folder: FolderIcon,
  text: TextFileIcon,
  skills: SkillsIcon,
}

const DESKTOP_ICONS = DESKTOP_ICONS_CONFIG.map((item) => ({
  ...item,
  Icon: DESKTOP_ICON_MAP[item.iconType] ?? FolderIcon,
}))

function formatShortIST(date) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: SITE_PROFILE.timezone || 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(date)
    .toLowerCase()
}

const SESSION_KEY = 'athrvv-session-v1'
const WALLPAPER_STORAGE_KEY = 'athrvv-wallpaper'
const VALID_APP_IDS = Object.keys(INITIAL_STATES)
const VALID_WALLPAPER_IDS = new Set(WALLPAPERS.map((w) => w.id))
const VALID_DESKTOP_ICON_IDS = new Set(DESKTOP_ICONS.map((item) => item.id))

function loadStoredWallpaper() {
  try {
    if (typeof window === 'undefined') return null
    const raw = window.localStorage.getItem(WALLPAPER_STORAGE_KEY)
    return raw && VALID_WALLPAPER_IDS.has(raw) ? raw : null
  } catch {
    return null
  }
}

function parseHashRoute() {
  if (typeof window === 'undefined') return { appId: null, noteSlug: null, projectSlug: null }
  const raw = window.location.hash.replace(/^#/, '').trim()
  if (!raw) return { appId: null, noteSlug: null, projectSlug: null }
  const decodeSlug = (slice) => {
    try {
      return decodeURIComponent(slice) || null
    } catch {
      return slice || null
    }
  }
  if (raw === 'notes' || raw.startsWith('notes/')) {
    const noteSlug = raw.startsWith('notes/') ? decodeSlug(raw.slice('notes/'.length).trim()) : null
    return { appId: 'notes', noteSlug, projectSlug: null }
  }
  if (raw === 'projects' || raw.startsWith('projects/')) {
    const projectSlug = raw.startsWith('projects/')
      ? decodeSlug(raw.slice('projects/'.length).trim())
      : null
    return { appId: 'projects', noteSlug: null, projectSlug }
  }
  return VALID_APP_IDS.includes(raw)
    ? { appId: raw, noteSlug: null, projectSlug: null }
    : { appId: null, noteSlug: null, projectSlug: null }
}

function loadSessionState() {
  try {
    if (typeof window === 'undefined') return null
    const raw = window.sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null

    const appearance = data.appearance === 'dark' || data.appearance === 'light' ? data.appearance : 'light'
    const wallpaperMode =
      typeof data.wallpaperMode === 'string' && VALID_WALLPAPER_IDS.has(data.wallpaperMode)
        ? data.wallpaperMode
        : DEFAULT_WALLPAPER_ID
    const activeApp = VALID_APP_IDS.includes(data.activeApp) ? data.activeApp : null

    const windows = { ...INITIAL_STATES }
    let maxZ = 3
    if (data.windows && typeof data.windows === 'object' && !Array.isArray(data.windows)) {
      for (const id of VALID_APP_IDS) {
        const entry = data.windows[id]
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue
        const z = typeof entry.zIndex === 'number' && Number.isFinite(entry.zIndex) && entry.zIndex > 0
          ? entry.zIndex
          : INITIAL_STATES[id].zIndex
        windows[id] = {
          isOpen: typeof entry.isOpen === 'boolean' ? entry.isOpen : INITIAL_STATES[id].isOpen,
          isMinimized: typeof entry.isMinimized === 'boolean' ? entry.isMinimized : false,
          isMaximized: typeof entry.isMaximized === 'boolean' ? entry.isMaximized : false,
          zIndex: z,
        }
        if (z > maxZ) maxZ = z
      }
    }

    const iconOffsets = {}
    if (data.iconOffsets && typeof data.iconOffsets === 'object' && !Array.isArray(data.iconOffsets)) {
      for (const [id, pos] of Object.entries(data.iconOffsets)) {
        if (
          VALID_DESKTOP_ICON_IDS.has(id) &&
          pos &&
          typeof pos === 'object' &&
          typeof pos.x === 'number' &&
          Number.isFinite(pos.x) &&
          typeof pos.y === 'number' &&
          Number.isFinite(pos.y)
        ) {
          iconOffsets[id] = { x: pos.x, y: pos.y }
        }
      }
    }

    const unlocked = data.unlocked === true

    return { appearance, wallpaperMode, activeApp, windows, iconOffsets, maxZ, unlocked }
  } catch {
    return null
  }
}

function App() {
  const [savedSession] = useState(loadSessionState)
  const [initialHashRoute] = useState(parseHashRoute)
  const initialHashApp = initialHashRoute.appId
  const [requestedNote, setRequestedNote] = useState(() =>
    initialHashRoute.noteSlug ? { slug: initialHashRoute.noteSlug, nonce: 0 } : null
  )
  const [activeNoteSlug, setActiveNoteSlug] = useState(() => {
    if (initialHashRoute.noteSlug) {
      const match = findNoteBySlug(initialHashRoute.noteSlug)
      if (match) return slugify(match.note.title)
    }
    const firstNote = NOTES_FOLDERS[0]?.notes[0]
    return firstNote ? slugify(firstNote.title) : null
  })
  const [activeProjectSlug, setActiveProjectSlug] = useState(() =>
    initialHashRoute.projectSlug ? slugify(initialHashRoute.projectSlug) || null : null
  )
  const noteRouteNonceRef = useRef(0)
  const handleSelectProjectSlug = useCallback((slug) => {
    setActiveProjectSlug(slug ? slugify(slug) || null : null)
  }, [])
  const [appearance, setAppearance] = useState(() => savedSession?.appearance ?? 'light')
  const [wallpaperMode, setWallpaperMode] = useState(
    () => loadStoredWallpaper() ?? savedSession?.wallpaperMode ?? DEFAULT_WALLPAPER_ID
  )
  const [brightness, setBrightness] = useState(100)
  const [volume, setVolume] = useState(72)
  const [hideDock, setHideDock] = useState(false)
  const [dockPeek, setDockPeek] = useState(false)
  const [hideBioCard, setHideBioCard] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  // Single global overlay controller enforcing strict mutual exclusion across ALL popovers/menus/NC/Spotlight
  const [activeOverlay, setActiveOverlay] = useState(null) // null | 'brand' | 'menu:<label>' | 'status' | 'controlCenter' | 'notificationCenter' | 'spotlight' | 'desktopMenu' | 'dockMenu'
  const [isAltHeld, setIsAltHeld] = useState(false)
  const [selectedDesktopId, setSelectedDesktopId] = useState(null)
  const [iconOffsets, setIconOffsets] = useState(() => savedSession?.iconOffsets ?? {})
  const iconDragRef = useRef(null)
  const [desktopMenu, setDesktopMenu] = useState(null)
  const [ctxSubmenu, setCtxSubmenu] = useState(null)

  const spotlightOpen = activeOverlay === 'spotlight'
  const ncOpen = activeOverlay === 'notificationCenter'
  const closeAllOverlays = useCallback(() => {
    setActiveOverlay(null)
    setDesktopMenu(null)
    setCtxSubmenu(null)
  }, [])
  const [isPhone, setIsPhone] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  // Lock on fresh tab; skip LockScreen on reload once unlocked in this session
  const [locked, setLocked] = useState(() => !savedSession?.unlocked)
  const [windows, setWindows] = useState(() => {
    const base = savedSession?.windows ?? INITIAL_STATES
    if (!initialHashApp) return base
    const nextZ = (savedSession?.maxZ ?? 3) + 1
    return {
      ...base,
      [initialHashApp]: { ...base[initialHashApp], isOpen: true, isMinimized: false, zIndex: nextZ },
    }
  })
  const [rects, setRects] = useState(() =>
    computeInitialRects(
      typeof window !== 'undefined' ? window.innerWidth : 1280,
      typeof window !== 'undefined' ? window.innerHeight : 760
    )
  )
  const [activeApp, setActiveApp] = useState(() => initialHashApp ?? savedSession?.activeApp ?? null)
  const [aboutAppTarget, setAboutAppTarget] = useState('finder')
  const [slowMoWin, setSlowMoWin] = useState(null)
  const [exitModes, setExitModes] = useState({})
  const [toastMsg, setToastMsg] = useState(null)
  const [wordmarkWave, setWordmarkWave] = useState(0)
  const [now, setNow] = useState(() => new Date())
  const zCounterRef = useRef((savedSession?.maxZ ?? 3) + (initialHashApp ? 1 : 0))
  const windowsRef = useRef(windows)
  useEffect(() => {
    windowsRef.current = windows
  }, [windows])
  const toastTimerRef = useRef(null)
  const slowMoTimerRef = useRef(null)
  const dockHideTimerRef = useRef(null)
  const rafIdsRef = useRef([])
  const bioClicksRef = useRef({ count: 0, lastAt: 0 })

  const scheduleRaf = useCallback((fn) => {
    const id = requestAnimationFrame(() => {
      rafIdsRef.current = rafIdsRef.current.filter((r) => r !== id)
      fn()
    })
    rafIdsRef.current.push(id)
    return id
  }, [])

  const showToast = useCallback((msg) => {
    setToastMsg(msg)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600)
  }, [])

  const handleWordmarkClick = useCallback(() => {
    const t = Date.now()
    if (t - bioClicksRef.current.lastAt > 2200) {
      bioClicksRef.current = { count: 1, lastAt: t }
    } else {
      bioClicksRef.current = { count: bioClicksRef.current.count + 1, lastAt: t }
    }
    if (bioClicksRef.current.count >= 5) {
      bioClicksRef.current = { count: 0, lastAt: 0 }
      setWordmarkWave((w) => w + 1)
      showToast(EASTER_EGG_TOASTS.bioSecretToast)
    }
  }, [showToast])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
      if (slowMoTimerRef.current) clearTimeout(slowMoTimerRef.current)
      if (dockHideTimerRef.current) clearTimeout(dockHideTimerRef.current)
      rafIdsRef.current.forEach((id) => cancelAnimationFrame(id))
      rafIdsRef.current = []
    }
  }, [])

  const isDark = appearance === 'dark'

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  useEffect(() => {
    document.body.classList.toggle('calm', reduceMotion)
  }, [reduceMotion])

  // Sync currently focused visible window to URL hash (replaceState avoids history clutter)
  useEffect(() => {
    try {
      const topVisible = Object.entries(windows)
        .filter(([, w]) => w.isOpen && !w.isMinimized)
        .sort((a, b) => b[1].zIndex - a[1].zIndex)[0]?.[0] ?? null
      const focusedApp =
        activeApp && windows[activeApp]?.isOpen && !windows[activeApp]?.isMinimized
          ? activeApp
          : topVisible
      const hashTarget =
        focusedApp === 'notes' && activeNoteSlug
          ? `notes/${activeNoteSlug}`
          : focusedApp === 'projects' && activeProjectSlug
            ? `projects/${activeProjectSlug}`
            : focusedApp
      const desiredHash = hashTarget ? `#${hashTarget}` : ''
      if (window.location.hash !== desiredHash) {
        const nextUrl = desiredHash || `${window.location.pathname}${window.location.search}`
        window.history.replaceState(null, '', nextUrl)
      }
    } catch {
      // Ignore restricted history environments
    }
  }, [activeApp, activeNoteSlug, activeProjectSlug, windows])

  // Open & focus valid #<appId>, #notes/<slug>, or #projects/<slug> when URL hash changes (safely ignore unknown hashes)
  useEffect(() => {
    const onHashChange = () => {
      const { appId, noteSlug, projectSlug } = parseHashRoute()
      if (!appId) return
      closeAllOverlays()
      if (appId === 'notes' && noteSlug) {
        const match = findNoteBySlug(noteSlug)
        const nextSlug = match
          ? slugify(match.note.title)
          : NOTES_FOLDERS[0]?.notes[0]
            ? slugify(NOTES_FOLDERS[0].notes[0].title)
            : null
        noteRouteNonceRef.current += 1
        setRequestedNote({ slug: noteSlug, nonce: noteRouteNonceRef.current })
        setActiveNoteSlug(nextSlug)
      } else if (appId === 'projects') {
        setActiveProjectSlug(projectSlug ? slugify(projectSlug) || null : null)
      }
      const nextZ = ++zCounterRef.current
      setWindows((prev) => ({
        ...prev,
        [appId]: { ...prev[appId], isOpen: true, isMinimized: false, zIndex: nextZ },
      }))
      setActiveApp(appId)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [closeAllOverlays])

  // Persist lightweight desktop session state (including unlocked flag; never Notes edits or Reminders items)
  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          unlocked: !locked,
          appearance,
          wallpaperMode,
          activeApp,
          windows,
          iconOffsets,
        })
      )
    } catch {
      // Ignore storage quota or restricted sessionStorage environments
    }
  }, [locked, appearance, wallpaperMode, activeApp, windows, iconOffsets])

  useEffect(() => {
    const onResize = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      setIsPhone(vw < 768)
      if (vw >= 768) {
        setRects((prev) => {
          const next = { ...prev }
          Object.keys(next).forEach((id) => {
            next[id] = clampRectToViewport(next[id], vw, vh)
          })
          return next
        })
      }
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Single shared clock aligned to exact minute rollover so MenuBar & Hero always match
  useEffect(() => {
    let intervalId = null
    const msToNextMin = 60000 - (Date.now() % 60000) + 50
    const timeoutId = setTimeout(() => {
      setNow(new Date())
      intervalId = setInterval(() => setNow(new Date()), 60000)
    }, msToNextMin)
    return () => {
      clearTimeout(timeoutId)
      if (intervalId) clearInterval(intervalId)
    }
  }, [])

  // Track Option/Alt key for green traffic light '+' glyph swap (reset on tab blur)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Alt') setIsAltHeld(true)
    }
    const onKeyUp = (e) => {
      if (e.key === 'Alt') setIsAltHeld(false)
    }
    const onBlur = () => setIsAltHeld(false)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  const openApps = useMemo(
    () =>
      Object.entries(windows)
        .filter(([, w]) => w.isOpen)
        .map(([id]) => id),
    [windows]
  )

  const hasMaximizedVisible = useMemo(
    () => Object.values(windows).some((w) => w.isOpen && !w.isMinimized && w.isMaximized),
    [windows]
  )

  const effectiveDockHidden = hideDock || (hasMaximizedVisible && !dockPeek)

  useEffect(() => {
    document.documentElement.style.setProperty('--dockh', effectiveDockHidden ? '0px' : '76px')
  }, [effectiveDockHidden])

  const handleToggleAppearance = useCallback(() => {
    setAppearance((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  // Persist active wallpaper selection safely in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(WALLPAPER_STORAGE_KEY, wallpaperMode)
    } catch {
      // Ignore restricted storage environments
    }
  }, [wallpaperMode])

  const handleSetWallpaper = useCallback((id) => {
    if (!VALID_WALLPAPER_IDS.has(id)) return
    setWallpaperMode(id)
  }, [])

  const handleToggleWallpaper = useCallback(() => {
    setWallpaperMode((prev) => {
      const curTone = getWallpaperTone(getWallpaperById(prev))
      return curTone === 'night' ? 'day' : 'night'
    })
  }, [])

  const clampWindowById = useCallback((id) => {
    if (typeof window === 'undefined' || window.innerWidth < 768) return
    const vw = window.innerWidth
    const vh = window.innerHeight
    setRects((prev) => {
      const r = prev[id]
      if (!r) return prev
      const clamped = clampRectToViewport(r, vw, vh)
      if (clamped.x === r.x && clamped.y === r.y && clamped.w === r.w && clamped.h === r.h) {
        return prev
      }
      return { ...prev, [id]: clamped }
    })
  }, [])

  const handleFocusApp = useCallback(
    (id) => {
      closeAllOverlays()
      clampWindowById(id)
      const nextZ = ++zCounterRef.current
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], zIndex: nextZ },
      }))
      setActiveApp(id)
    },
    [closeAllOverlays, clampWindowById]
  )

  const handleOpenApp = useCallback(
    (id) => {
      if (!APP_META[id]) return
      closeAllOverlays()
      clampWindowById(id)
      window.dispatchEvent(new CustomEvent('dock-bounce', { detail: id }))
      const nextZ = ++zCounterRef.current
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], isOpen: true, isMinimized: false, zIndex: nextZ },
      }))
      setActiveApp(id)
    },
    [closeAllOverlays, clampWindowById]
  )

  const handleCloseApp = useCallback(
    (id) => {
      if (!windowsRef.current[id]?.isOpen) return
      if (id === 'notes') setRequestedNote(null)
      if (id === 'projects') setActiveProjectSlug(null)
      setExitModes((prev) => ({ ...prev, [id]: 'close' }))
      scheduleRaf(() => {
        const cur = windowsRef.current
        if (!cur[id]?.isOpen) return
        const next = {
          ...cur,
          [id]: { ...cur[id], isOpen: false, isMinimized: false, isMaximized: false },
        }
        const remaining = Object.entries(next)
          .filter(([, w]) => w.isOpen && !w.isMinimized)
          .sort((a, b) => b[1].zIndex - a[1].zIndex)
        setWindows(next)
        setActiveApp(remaining[0]?.[0] ?? null)
      })
    },
    [scheduleRaf]
  )

  const handleMinimizeApp = useCallback(
    (id, shift = false) => {
      if (!windowsRef.current[id]?.isOpen || windowsRef.current[id]?.isMinimized) return
      setExitModes((prev) => ({ ...prev, [id]: 'minimize' }))
      const commit = () => {
        const cur = windowsRef.current
        if (!cur[id]?.isOpen || cur[id]?.isMinimized) return
        const next = {
          ...cur,
          [id]: { ...cur[id], isMinimized: true },
        }
        const remaining = Object.entries(next)
          .filter(([, w]) => w.isOpen && !w.isMinimized)
          .sort((a, b) => b[1].zIndex - a[1].zIndex)
        setWindows(next)
        setActiveApp(remaining[0]?.[0] ?? null)
      }
      if (shift) {
        setSlowMoWin(id)
        if (slowMoTimerRef.current) clearTimeout(slowMoTimerRef.current)
        slowMoTimerRef.current = setTimeout(() => setSlowMoWin(null), 1700)
        scheduleRaf(() => scheduleRaf(commit))
      } else {
        scheduleRaf(commit)
      }
    },
    [scheduleRaf]
  )

  const handleToggleMaximizeApp = useCallback(
    (id, shift = false) => {
      if (APP_META[id]?.fixedSize) return
      const commit = () => {
        const nextZ = ++zCounterRef.current
        setWindows((prev) => ({
          ...prev,
          [id]: { ...prev[id], isMaximized: !prev[id].isMaximized, zIndex: nextZ },
        }))
        setActiveApp(id)
      }
      if (shift) {
        setSlowMoWin(id)
        if (slowMoTimerRef.current) clearTimeout(slowMoTimerRef.current)
        slowMoTimerRef.current = setTimeout(() => setSlowMoWin(null), 1700)
        scheduleRaf(() => scheduleRaf(commit))
      } else {
        commit()
      }
    },
    [scheduleRaf]
  )

  const handleMoveResize = useCallback((id, nextRect) => {
    setRects((prev) => ({ ...prev, [id]: nextRect }))
  }, [])

  const handleCenterActive = useCallback(() => {
    const r = rects[activeApp]
    if (!r) return
    const vw = window.innerWidth
    const vh = window.innerHeight
    const dockInset = effectiveDockHidden ? 16 : 78
    setRects((prev) => ({
      ...prev,
      [activeApp]: {
        ...r,
        x: Math.max(12, Math.round((vw - r.w) / 2)),
        y: Math.max(30, Math.round(26 + (vh - 26 - dockInset - r.h) / 2)),
      },
    }))
  }, [activeApp, rects, effectiveDockHidden])

  const handleCycleWindows = useCallback(() => {
    const visible = Object.entries(windowsRef.current)
      .filter(([, w]) => w.isOpen && !w.isMinimized)
      .sort((a, b) => b[1].zIndex - a[1].zIndex)
      .map(([id]) => id)
    if (visible.length < 2) return
    const nextId = visible[visible.length - 1]
    handleFocusApp(nextId)
  }, [handleFocusApp])

  const handleBringAllToFront = useCallback(() => {
    const next = { ...windowsRef.current }
    let z = zCounterRef.current
    Object.keys(next).forEach((id) => {
      if (next[id].isOpen) {
        z += 1
        next[id] = { ...next[id], isMinimized: false, zIndex: z }
      }
    })
    zCounterRef.current = z
    setWindows(next)
  }, [])

  // Global keyboard shortcuts (never hijack text editing inside inputs/textareas)
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target
      const isEditable =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      const meta = e.metaKey || e.ctrlKey
      const key = e.key.toLowerCase()

      if (e.key === 'Escape') {
        closeAllOverlays()
        return
      }
      if (meta && key === 'k') {
        e.preventDefault()
        setDesktopMenu(null)
        setCtxSubmenu(null)
        setActiveOverlay((prev) => (prev === 'spotlight' ? null : 'spotlight'))
        return
      }
      if (isEditable) return

      if (meta && e.key === '`') {
        e.preventDefault()
        handleCycleWindows()
      } else if (meta && key === 'w') {
        if (windowsRef.current[activeApp]?.isOpen) {
          e.preventDefault()
          handleCloseApp(activeApp)
        }
      } else if (meta && key === 'm') {
        if (windowsRef.current[activeApp]?.isOpen && !windowsRef.current[activeApp]?.isMinimized) {
          e.preventDefault()
          handleMinimizeApp(activeApp)
        }
      } else if (meta && e.altKey && key === 'd') {
        e.preventDefault()
        setHideDock((v) => !v)
      } else if (meta && key === 'n') {
        e.preventDefault()
        handleOpenApp(activeApp || 'finder')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeApp, closeAllOverlays, handleCycleWindows, handleCloseApp, handleMinimizeApp, handleOpenApp])

  const renderAppContent = (id) => {
    switch (id) {
      case 'finder':
        return (
          <FinderApp
            isDark={isDark}
            onOpenApp={handleOpenApp}
            onOpenSpotlight={() => {
              setDesktopMenu(null)
              setCtxSubmenu(null)
              setActiveOverlay('spotlight')
            }}
            onShowToast={showToast}
          />
        )
      case 'safari':
        return (
          <SafariApp
            isFocused={
              activeApp === 'safari' &&
              Boolean(windows.safari?.isOpen && !windows.safari?.isMinimized) &&
              !activeOverlay
            }
            onOpenSpotlight={() => {
              setDesktopMenu(null)
              setCtxSubmenu(null)
              setActiveOverlay('spotlight')
            }}
            onShowToast={showToast}
          />
        )
      case 'projects':
        return (
          <ProjectsApp
            activeSlug={activeProjectSlug}
            onSelectSlug={handleSelectProjectSlug}
            onShowToast={showToast}
          />
        )
      case 'terminal':
        return (
          <TerminalApp
            appearance={appearance}
            wallpaperMode={wallpaperMode}
            onToggleAppearance={handleToggleAppearance}
            onToggleWallpaper={handleToggleWallpaper}
            onOpenApp={handleOpenApp}
          />
        )
      case 'notes':
        return (
          <NotesApp
            key={requestedNote ? `route-${requestedNote.nonce}` : 'notes-default'}
            requestedNote={requestedNote}
            onActiveNoteChange={setActiveNoteSlug}
            onOpenApp={handleOpenApp}
            onShowToast={showToast}
          />
        )
      case 'music':
        return <MusicApp />
      case 'reminders':
        return <RemindersApp />
      case 'mail':
        return <MailApp />
      case 'trash':
        return <TrashApp />
      case 'about':
        return <AboutApp onOpenApp={handleOpenApp} />
      case 'aboutApp':
        return (
          <AboutSingleApp
            appId={aboutAppTarget}
            onOpen={() => {
              const target = aboutAppTarget
              const nextZ = ++zCounterRef.current
              setWindows((prev) => ({
                ...prev,
                aboutApp: { ...prev.aboutApp, isOpen: false, isMinimized: false },
                [target]: { ...prev[target], isOpen: true, isMinimized: false, zIndex: nextZ },
              }))
              setActiveApp(target)
            }}
          />
        )
      case 'settings':
        return (
          <SettingsApp
            appearance={appearance}
            onToggleAppearance={handleToggleAppearance}
            wallpaperMode={wallpaperMode}
            onSelectWallpaper={handleSetWallpaper}
            onToggleWallpaper={handleToggleWallpaper}
            hideDock={hideDock}
            onToggleHideDock={() => setHideDock((v) => !v)}
            hideBioCard={hideBioCard}
            onToggleHideBioCard={() => setHideBioCard((v) => !v)}
            brightness={brightness}
            onBrightnessChange={setBrightness}
            reduceMotion={reduceMotion}
            onToggleReduceMotion={() => setReduceMotion((v) => !v)}
          />
        )
      default:
        return null
    }
  }

  const dimOpacity = ((100 - brightness) / 100) * 0.85

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
    <div
      className="relative h-screen w-screen overflow-hidden select-none"
      onMouseDown={() => {
        setSelectedDesktopId(null)
      }}
      onContextMenu={(e) => {
        if (isPhone) return
        if (e.target.closest?.('[role="dialog"], header, [data-dock-id]')) return
        e.preventDefault()
        setCtxSubmenu(null)
        setDesktopMenu({
          x: Math.min(e.clientX, window.innerWidth - 220),
          y: Math.min(Math.max(32, e.clientY), window.innerHeight - 210),
          flipLeft: window.innerWidth - e.clientX < 380,
        })
        setActiveOverlay('desktopMenu')
      }}
    >
      {/* Full-Screen Smooth Day/Night Wallpaper */}
      <Wallpaper mode={wallpaperMode} />

      {/* Mobile iOS Home Screen vs Desktop OS Shell */}
      {isPhone ? (
        <MobileHome timeText={formatShortIST(now)} onOpenApp={handleOpenApp} />
      ) : (
        <>
          {/* Top Menu Bar (26px) */}
          <MenuBar
            now={now}
            activeApp={activeApp}
            openApps={openApps}
            activeOverlay={activeOverlay}
            onSetOverlay={(next) => {
              if (next !== 'desktopMenu') {
                setDesktopMenu(null)
                setCtxSubmenu(null)
              }
              setActiveOverlay(next)
            }}
            onCloseAllOverlays={closeAllOverlays}
            appearance={appearance}
            onToggleAppearance={handleToggleAppearance}
            wallpaperMode={wallpaperMode}
            onSelectWallpaper={handleSetWallpaper}
            onToggleWallpaper={handleToggleWallpaper}
            hideDock={hideDock}
            onToggleHideDock={() => setHideDock((v) => !v)}
            hideBioCard={hideBioCard}
            onToggleHideBioCard={() => setHideBioCard((v) => !v)}
            reduceMotion={reduceMotion}
            onToggleReduceMotion={() => setReduceMotion((v) => !v)}
            brightness={brightness}
            onBrightnessChange={setBrightness}
            volume={volume}
            onVolumeChange={setVolume}
            onOpenApp={handleOpenApp}
            aboutAppTarget={aboutAppTarget}
            onOpenAboutApp={(targetId) => {
              const safeId = APP_ABOUT[targetId] ? targetId : 'finder'
              setAboutAppTarget(safeId)
              handleOpenApp('aboutApp')
            }}
            onCloseActive={() => windows[activeApp]?.isOpen && handleCloseApp(activeApp)}
            onMinimizeActive={() => windows[activeApp]?.isOpen && handleMinimizeApp(activeApp)}
            onToggleMaximizeActive={() => windows[activeApp]?.isOpen && handleToggleMaximizeApp(activeApp)}
            onCenterActive={handleCenterActive}
            onCycleWindows={handleCycleWindows}
            onBringAllToFront={handleBringAllToFront}
            onOpenSpotlight={() => {
              setDesktopMenu(null)
              setCtxSubmenu(null)
              setActiveOverlay('spotlight')
            }}
            onToggleNotificationCenter={() => {
              setDesktopMenu(null)
              setCtxSubmenu(null)
              setActiveOverlay((prev) =>
                prev === 'notificationCenter' ? null : 'notificationCenter'
              )
            }}
            onLockScreen={() => {
              closeAllOverlays()
              setLocked(true)
            }}
            onShowToast={showToast}
          />

          {/* Desktop Background Layer: Floating Bio Card + Right Double-Click Icons */}
          <div className="fixed top-[26px] bottom-0 left-0 right-0 z-[5] pointer-events-none">
            {!hideBioCard && (
              <aside className="os-bio-card pointer-events-auto hidden lg:block absolute top-[20px] left-[20px] w-[330px] px-[20px] py-[18px] text-white">
                <button
                  type="button"
                  onClick={handleWordmarkClick}
                  aria-label={SITE_PROFILE.brand}
                  className="text-[54px] font-wordmark leading-[0.9] text-white text-left cursor-pointer focus:outline-none"
                >
                  {SITE_PROFILE.brand.split('').map((ch, idx) => (
                    <span
                      key={`${wordmarkWave}-${idx}`}
                      style={
                        wordmarkWave > 0
                          ? { animationDelay: `${idx * 55}ms` }
                          : undefined
                      }
                      className={`wordmark-letter ${
                        wordmarkWave > 0 ? 'animate-wordmark-wave' : ''
                      }`}
                    >
                      {ch}
                    </span>
                  ))}
                </button>
                <p className="font-editorial mt-[10px] text-[25px] leading-[1.1] text-white/95">
                  {SITE_PROFILE.tagline}
                </p>
                <p className="mt-[8px] text-[13px] leading-[1.42] text-white/85">
                  <strong className="font-semibold text-white">{SITE_PROFILE.leadName}</strong>{' '}
                  {SITE_PROFILE.bio}
                </p>
                <div className="mt-[12px] text-[12px] text-white/70 tabular-nums">
                  {SITE_PROFILE.locationFooter} · {formatShortIST(now)} {SITE_PROFILE.timezoneLabel}
                </div>
              </aside>
            )}

            {/* Right-aligned double-click desktop icons (fade while Notification Centre is open) */}
            <div
              className={`absolute top-4 right-4 flex flex-col items-center gap-2.5 transition-opacity duration-200 ${
                ncOpen ? 'opacity-0 pointer-events-none' : 'pointer-events-auto opacity-100'
              }`}
            >
              {DESKTOP_ICONS.map((item, idx) => {
                const DesktopIcon = item.Icon
                const selected = selectedDesktopId === item.id
                const offset = iconOffsets[item.id] ?? { x: 0, y: 0 }
                return (
                  <button
                    key={item.id}
                    type="button"
                    style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
                    onMouseDown={(e) => {
                      e.stopPropagation()
                      setSelectedDesktopId(item.id)
                    }}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return
                      e.stopPropagation()
                      setSelectedDesktopId(item.id)
                      e.currentTarget.setPointerCapture?.(e.pointerId)
                      iconDragRef.current = {
                        id: item.id,
                        idx,
                        pointerId: e.pointerId,
                        startX: e.clientX,
                        startY: e.clientY,
                        originX: offset.x,
                        originY: offset.y,
                      }
                    }}
                    onPointerMove={(e) => {
                      const st = iconDragRef.current
                      if (!st || st.id !== item.id || st.pointerId !== e.pointerId) return
                      const dx = e.clientX - st.startX
                      const dy = e.clientY - st.startY
                      if (Math.hypot(dx, dy) < 4) return
                      const vw = window.innerWidth
                      const vh = window.innerHeight
                      const minX = -(vw - 112 - 16)
                      const maxX = 8
                      const minY = -(idx * 102 + 8)
                      const maxY = Math.max(minY, vh - 26 - 16 - 94 - 92 - idx * 102)
                      const nextX = Math.max(minX, Math.min(maxX, st.originX + dx))
                      const nextY = Math.max(minY, Math.min(maxY, st.originY + dy))
                      st.pendingOffset = { x: nextX, y: nextY }
                      e.currentTarget.style.willChange = 'transform'
                      e.currentTarget.style.transform = `translate3d(${nextX}px, ${nextY}px, 0)`
                    }}
                    onPointerUp={(e) => {
                      const st = iconDragRef.current
                      if (!st || st.pointerId !== e.pointerId) return
                      e.currentTarget.releasePointerCapture?.(e.pointerId)
                      e.currentTarget.style.willChange = ''
                      iconDragRef.current = null
                      if (st.pendingOffset) {
                        setIconOffsets((prev) => ({ ...prev, [item.id]: st.pendingOffset }))
                      }
                    }}
                    onPointerCancel={(e) => {
                      if (iconDragRef.current?.pointerId === e.pointerId) {
                        e.currentTarget.style.willChange = ''
                        iconDragRef.current = null
                      }
                    }}
                    onDoubleClick={() => handleOpenApp(item.target)}
                    onClick={() => setSelectedDesktopId(item.id)}
                    className={`w-[96px] rounded-[10px] px-1.5 py-2 flex flex-col items-center gap-1 transition-colors cursor-pointer touch-none ${
                      selected
                        ? 'bg-white/22 ring-1 ring-white/40'
                        : 'hover:bg-white/12'
                    }`}
                  >
                    <div className="w-[62px] h-[62px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)]">
                      <DesktopIcon className="w-full h-full" />
                    </div>
                    <span
                      className={`text-[12px] font-medium text-white leading-tight text-center px-1.5 rounded ${
                        selected
                          ? 'bg-[#007aff]'
                          : '[text-shadow:0_1px_3px_rgba(0,0,0,0.92),0_0_8px_rgba(0,0,0,0.45)]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Floating Glassmorphic Dock + 6px bottom-edge instant hover peek */}
          {hasMaximizedVisible && !hideDock && (
            <div
              onMouseEnter={() => {
                if (dockHideTimerRef.current) clearTimeout(dockHideTimerRef.current)
                setDockPeek(true)
              }}
              aria-hidden="true"
              className="fixed bottom-0 left-0 right-0 h-[6px] z-[42]"
            />
          )}
          <Dock
            openApps={openApps}
            hidden={effectiveDockHidden}
            dockMenuOpen={activeOverlay === 'dockMenu'}
            onOpenDockMenu={() => {
              setDesktopMenu(null)
              setCtxSubmenu(null)
              setActiveOverlay('dockMenu')
            }}
            onCloseOverlays={closeAllOverlays}
            onOpenApp={handleOpenApp}
            onHideApp={handleMinimizeApp}
            onQuitApp={handleCloseApp}
            onDockMouseEnter={() => {
              if (dockHideTimerRef.current) clearTimeout(dockHideTimerRef.current)
            }}
            onDockMouseLeave={() => {
              if (!hasMaximizedVisible) return
              if (dockHideTimerRef.current) clearTimeout(dockHideTimerRef.current)
              dockHideTimerRef.current = setTimeout(() => setDockPeek(false), 140)
            }}
          />

          {/* Premium Compact macOS Desktop Right-Click Context Menu */}
          <AnimatePresence>
            {activeOverlay === 'desktopMenu' && desktopMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.1 }}
                onMouseDown={(e) => e.stopPropagation()}
                onMouseLeave={() => setCtxSubmenu(null)}
                style={{ left: desktopMenu.x, top: desktopMenu.y }}
                className="os-ctx-menu pointer-events-auto fixed z-[68] w-[206px] p-1.5 text-[13px] select-none"
              >
                {/* New Window ▸ submenu */}
                <div
                  className="relative"
                  onMouseEnter={() => setCtxSubmenu('new')}
                >
                  <button
                    type="button"
                    onClick={() => setCtxSubmenu(ctxSubmenu === 'new' ? null : 'new')}
                    className={`w-full px-2.5 py-[4px] rounded-[6px] text-left font-medium flex items-center justify-between cursor-pointer ${
                      ctxSubmenu === 'new'
                        ? 'bg-[#007aff] text-white'
                        : 'hover:bg-[#007aff] hover:text-white'
                    }`}
                  >
                    <span>New Window</span>
                    <span className="text-[11px] opacity-75">▸</span>
                  </button>
                  {ctxSubmenu === 'new' && (
                    <div
                      className={`os-ctx-menu absolute top-0 w-[148px] p-1.5 ${
                        desktopMenu.flipLeft ? 'right-[calc(100%+4px)]' : 'left-[calc(100%+4px)]'
                      }`}
                    >
                      {[
                        { id: 'finder', label: 'Finder' },
                        { id: 'safari', label: 'Safari' },
                        { id: 'terminal', label: 'Terminal' },
                        { id: 'notes', label: 'Notes' },
                      ].map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => {
                            closeAllOverlays()
                            handleOpenApp(w.id)
                          }}
                          className="w-full px-2.5 py-[4px] rounded-[6px] text-left font-medium hover:bg-[#007aff] hover:text-white cursor-pointer"
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Change Wallpaper ▸ submenu */}
                <div
                  className="relative"
                  onMouseEnter={() => setCtxSubmenu('wall')}
                >
                  <button
                    type="button"
                    onClick={() => setCtxSubmenu(ctxSubmenu === 'wall' ? null : 'wall')}
                    className={`w-full px-2.5 py-[4px] rounded-[6px] text-left font-medium flex items-center justify-between cursor-pointer ${
                      ctxSubmenu === 'wall'
                        ? 'bg-[#007aff] text-white'
                        : 'hover:bg-[#007aff] hover:text-white'
                    }`}
                  >
                    <span>Change Wallpaper</span>
                    <span className="text-[11px] opacity-75">▸</span>
                  </button>
                  {ctxSubmenu === 'wall' && (
                    <div
                      className={`os-ctx-menu absolute top-0 w-[168px] p-1.5 ${
                        desktopMenu.flipLeft ? 'right-[calc(100%+4px)]' : 'left-[calc(100%+4px)]'
                      }`}
                    >
                      {WALLPAPERS.map((wp) => {
                        const active = wallpaperMode === wp.id
                        return (
                          <button
                            key={wp.id}
                            type="button"
                            onMouseEnter={() => preloadWallpaper(wp.src)}
                            onFocus={() => preloadWallpaper(wp.src)}
                            onClick={() => {
                              handleSetWallpaper(wp.id)
                              closeAllOverlays()
                            }}
                            className="w-full px-2.5 py-[4px] rounded-[6px] text-left font-medium hover:bg-[#007aff] hover:text-white cursor-pointer truncate"
                          >
                            {active ? `✓ ${wp.label}` : `   ${wp.label}`}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onMouseEnter={() => setCtxSubmenu(null)}
                  onClick={() => {
                    setHideBioCard((v) => !v)
                    closeAllOverlays()
                  }}
                  className="w-full px-2.5 py-[4px] rounded-[6px] text-left font-medium hover:bg-[#007aff] hover:text-white cursor-pointer"
                >
                  {hideBioCard ? 'Show Desktop Title' : 'Hide Desktop Title'}
                </button>

                <button
                  type="button"
                  disabled
                  onMouseEnter={() => setCtxSubmenu(null)}
                  className="w-full px-2.5 py-[4px] rounded-[6px] text-left font-medium opacity-40 cursor-default"
                >
                  Use Stacks
                </button>

                <div className="my-1 h-[0.5px] mx-2 bg-[var(--pop-sep)]" />

                <button
                  type="button"
                  onMouseEnter={() => setCtxSubmenu(null)}
                  onClick={() => {
                    handleToggleAppearance()
                    closeAllOverlays()
                  }}
                  className="w-full px-2.5 py-[4px] rounded-[6px] text-left font-medium hover:bg-[#007aff] hover:text-white cursor-pointer"
                >
                  Toggle Appearance
                </button>

                <button
                  type="button"
                  onMouseEnter={() => setCtxSubmenu(null)}
                  onClick={() => {
                    closeAllOverlays()
                    handleOpenApp('about')
                  }}
                  className="w-full px-2.5 py-[4px] rounded-[6px] text-left font-medium hover:bg-[#007aff] hover:text-white cursor-pointer"
                >
                  Get Info
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Window Layer (Desktop floating windows OR Mobile full-screen sheets) */}
      <div className="fixed inset-0 z-[25] pointer-events-none">
        <AnimatePresence>
          {Object.entries(APP_META).map(([id, meta]) => {
            const win = windows[id]
            if (!win.isOpen || win.isMinimized) return null
            return (
              <MacWindow
                key={id}
                id={id}
                title={
                  id === 'aboutApp'
                    ? `About ${(APP_ABOUT[aboutAppTarget] ?? APP_ABOUT.finder).name}`
                    : meta.title
                }
                rect={rects[id]}
                isDark={isDark}
                isActive={activeApp === id}
                isMaximized={win.isMaximized}
                isAltHeld={isAltHeld}
                isPhone={isPhone}
                darkChrome={meta.darkChrome}
                terminalChrome={meta.terminalChrome}
                alwaysLight={meta.alwaysLight}
                alwaysDark={meta.alwaysDark}
                fixedSize={meta.fixedSize}
                customChrome={meta.customChrome}
                glassModal={meta.glassModal}
                slowMo={slowMoWin === id}
                exitMode={exitModes[id] ?? 'close'}
                zIndex={win.zIndex}
                minWidth={meta.minWidth}
                minHeight={meta.minHeight}
                onFocus={handleFocusApp}
                onClose={handleCloseApp}
                onMinimize={handleMinimizeApp}
                onToggleMaximize={handleToggleMaximizeApp}
                onMoveResize={handleMoveResize}
              >
                <AppErrorBoundary appName={id === 'aboutApp' ? 'About' : meta.title}>
                  {renderAppContent(id)}
                </AppErrorBoundary>
              </MacWindow>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Transparent iframe-safe click-catcher starting BELOW the 26px Menu Bar */}
      {activeOverlay && activeOverlay !== 'spotlight' && (
        <div
          aria-hidden="true"
          onMouseDown={(e) => {
            e.stopPropagation()
            closeAllOverlays()
          }}
          className="fixed inset-x-0 top-[26px] bottom-0 z-[48] bg-transparent"
        />
      )}

      {/* Spotlight Search Modal */}
      <SpotlightModal
        open={spotlightOpen}
        onClose={closeAllOverlays}
        onOpenApp={handleOpenApp}
      />

      {/* Notification Centre Slide-over */}
      <NotificationCenter
        open={ncOpen}
        onClose={closeAllOverlays}
        onOpenApp={handleOpenApp}
      />

      {/* Lock Screen Overlay (Desktop & Mobile) */}
      <LockScreen locked={locked} isPhone={isPhone} onUnlock={() => setLocked(false)} />

      {/* Subtle Frosted macOS Easter Egg HUD Toast (z-[999] above Control Centre & all windows) */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-[42px] left-1/2 -translate-x-1/2 z-[999] px-4 py-2 rounded-full text-[12.5px] font-semibold whitespace-nowrap pointer-events-none select-none bg-[#1c1c1e]/90 text-white shadow-[0_12px_32px_rgba(0,0,0,0.32),inset_0_0_0_0.5px_rgba(255,255,255,0.22)] backdrop-blur-xl"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brightness Dim Overlay */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[130] bg-black pointer-events-none transition-opacity duration-150"
        style={{ opacity: dimOpacity }}
      />
    </div>
    </MotionConfig>
  )
}

export default App
