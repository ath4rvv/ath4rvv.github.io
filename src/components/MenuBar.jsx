import { useEffect, useRef, useState } from 'react'
import BrandWordmark from './BrandWordmark'
import { AnimatePresence, motion } from 'framer-motion'
import { Wifi, Search, Dumbbell } from 'lucide-react'
import ControlCenter from './ControlCenter'
import {
  SITE_PROFILE,
  WALLPAPERS,
  GYM_SPLIT_TITLE,
  GYM_SPLIT,
  NOTES_FOLDERS,
  SAFARI_BOOKMARKS,
  TERMINAL_SKILLS,
} from '../data/siteData'
import { preloadWallpaper } from '../utils/wallpaperTheme'

function formatISTClock(date) {
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: SITE_PROFILE.timezone || 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date)

  const get = (type) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('weekday')}, ${get('day')} ${get('month')}  ${get('hour')}:${get('minute')} ${get('dayPeriod').toLowerCase()}`
}

export default function MenuBar({
  now: sharedNow,
  activeApp,
  openApps,
  activeOverlay,
  onSetOverlay,
  onCloseAllOverlays,
  appearance,
  onToggleAppearance,
  wallpaperMode,
  onSelectWallpaper,
  onToggleWallpaper,
  hideDock,
  onToggleHideDock,
  hideBioCard,
  onToggleHideBioCard,
  reduceMotion,
  onToggleReduceMotion,
  brightness,
  onBrightnessChange,
  volume,
  onVolumeChange,
  onOpenApp,
  onOpenAboutApp,
  aboutAppTarget,
  onCloseActive,
  onMinimizeActive,
  onToggleMaximizeActive,
  onCenterActive,
  onCycleWindows,
  onBringAllToFront,
  onOpenSpotlight,
  onToggleNotificationCenter,
  onLockScreen,
  onShowToast,
}) {
  const [fallbackNow] = useState(() => new Date())
  const now = sharedNow ?? fallbackNow
  const [helpQuery, setHelpQuery] = useState('')
  const [copiedNotice, setCopiedNotice] = useState(false)
  const [brandHoverKey, setBrandHoverKey] = useState(0)
  const barRef = useRef(null)
  const switchedOnHoverRef = useRef(null)

  const openMenu =
    activeOverlay === 'brand'
      ? 'brand'
      : activeOverlay?.startsWith('menu:')
        ? activeOverlay.slice(5)
        : null
  const controlCenterOpen = activeOverlay === 'controlCenter'
  const statusOpen = activeOverlay === 'status'

  const isDark = appearance === 'dark'

  useEffect(() => {
    if (!copiedNotice) return
    const t = setTimeout(() => setCopiedNotice(false), 1800)
    return () => clearTimeout(t)
  }, [copiedNotice])

  const closeAllPanels = () => {
    onCloseAllOverlays?.()
  }

  const copyEmail = () => {
    navigator.clipboard?.writeText(SITE_PROFILE.email).catch(() => {})
    setCopiedNotice(true)
  }

  const displayAppId =
    activeApp === 'about'
      ? 'finder'
      : activeApp === 'aboutApp'
        ? aboutAppTarget || 'finder'
        : activeApp || 'finder'

  const appName =
    displayAppId === 'settings'
      ? 'System Settings'
      : displayAppId.charAt(0).toUpperCase() + displayAppId.slice(1)

  const windowListApps = openApps.filter((id) => id !== 'about' && id !== 'aboutApp')

  const menus = [
    {
      label: appName,
      bold: true,
      items: [
        { label: `About ${appName}`, action: () => onOpenAboutApp?.(displayAppId) },
        { divider: true },
        { label: `Hide ${appName}`, action: onMinimizeActive, disabled: !openApps.includes(displayAppId) },
        { label: 'Show All', action: onBringAllToFront },
        { divider: true },
        { label: `Quit ${appName}`, shortcut: '⌘W', action: onCloseActive, disabled: !openApps.includes(displayAppId) },
      ],
    },
    {
      label: 'File',
      items: [
        { label: `New ${appName} Window`, shortcut: '⌘N', action: () => onOpenApp(displayAppId) },
        { label: 'Close Window', shortcut: '⌘W', action: onCloseActive, disabled: openApps.length === 0 },
        { divider: true },
        { label: 'Copy Email Address', action: copyEmail },
      ],
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', shortcut: '⌘Z', disabled: true },
        { label: 'Redo', shortcut: '⇧⌘Z', disabled: true },
        { divider: true },
        { label: 'Cut', shortcut: '⌘X', disabled: true },
        { label: 'Copy', shortcut: '⌘C', disabled: true },
        { label: 'Paste', shortcut: '⌘V', disabled: true },
        { divider: true },
        { label: copiedNotice ? '✓ Email Copied' : 'Copy Email Address', action: copyEmail },
      ],
    },
    {
      label: 'View',
      items: [
        {
          label: `${hideDock ? '✓ ' : ''}Hide Dock`,
          shortcut: '⌥⌘D',
          action: onToggleHideDock,
        },
        {
          label: `${hideBioCard ? '✓ ' : ''}Hide Bio Card`,
          action: onToggleHideBioCard,
        },
        { divider: true },
        ...WALLPAPERS.map((wp) => ({
          label: `${wallpaperMode === wp.id ? '✓ ' : ''}Wallpaper: ${wp.label}`,
          action: () => {
            preloadWallpaper(wp.src)
            if (onSelectWallpaper) onSelectWallpaper(wp.id)
            else if (wallpaperMode !== wp.id) onToggleWallpaper()
          },
        })),
        { divider: true },
        {
          label: `Appearance: ${isDark ? 'Dark' : 'Light'}`,
          action: onToggleAppearance,
        },
      ],
    },
    {
      label: 'Window',
      items: [
        { label: 'Minimise', shortcut: '⌘M', action: onMinimizeActive, disabled: openApps.length === 0 },
        { label: 'Zoom', action: onToggleMaximizeActive, disabled: openApps.length === 0 },
        { label: 'Move to Centre', action: onCenterActive, disabled: openApps.length === 0 },
        { divider: true },
        { label: 'Cycle Through Windows', shortcut: '⌘`', action: onCycleWindows, disabled: openApps.length < 2 },
        { label: 'Bring All to Front', action: onBringAllToFront, disabled: openApps.length === 0 },
        ...(windowListApps.length > 0
          ? [
              { divider: true },
              ...windowListApps.map((id) => ({
                label: `${activeApp === id ? '✓ ' : '   '}${
                  id === 'settings' ? 'System Settings' : id.charAt(0).toUpperCase() + id.slice(1)
                }`,
                action: () => onOpenApp(id),
              })),
            ]
          : []),
      ],
    },
    {
      label: 'Help',
      isHelp: true,
      items: [
        { label: `${SITE_PROFILE.fullName} OS Help (Say hi)`, action: () => onOpenApp('mail') },
        { label: 'Open Spotlight Search', action: onOpenSpotlight },
      ],
    },
  ]

  const helpMatches = helpQuery.trim()
    ? [
        ...['Finder', 'Safari', 'Terminal', 'Notes', 'Music', 'Reminders', 'Mail', 'Trash', 'Settings'].map((a) => ({
          label: a,
          sub: 'App',
          app: a.toLowerCase(),
        })),
        ...SAFARI_BOOKMARKS.map((b) => ({ label: b.name, sub: 'Profile', app: 'safari' })),
        ...NOTES_FOLDERS.flatMap((f) =>
          f.notes.map((n) => ({ label: n.title, sub: 'Note', app: 'notes' }))
        ),
        ...TERMINAL_SKILLS.map((s) => ({ label: s.name, sub: 'Skill', app: 'terminal' })),
      ]
        .filter(
          (item) =>
            item.label.toLowerCase().includes(helpQuery.toLowerCase()) ||
            item.sub.toLowerCase().includes(helpQuery.toLowerCase())
        )
        .slice(0, 7)
    : []

  return (
    <div
      ref={barRef}
      onMouseDown={(e) => e.stopPropagation()}
      className="fixed top-0 left-0 right-0 z-[60] select-none"
    >
      <header className="os-menubar h-[26px] px-2.5 flex items-center justify-between text-[13px] text-white">
        {/* Left: Brand + Dynamic Menus */}
        <div className="flex items-center gap-0.5 min-w-0">
          <button
            type="button"
            onClick={() => onSetOverlay?.(openMenu === 'brand' ? null : 'brand')}
            onMouseEnter={() => setBrandHoverKey((k) => k + 1)}
            onMouseLeave={() => setBrandHoverKey(0)}
            aria-label={SITE_PROFILE.menuBrand}
            className={`h-[20px] px-2 rounded font-wordmark text-[14.5px] leading-none tracking-[-0.025em] inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              openMenu === 'brand' ? 'bg-white/22' : 'hover:bg-white/16'
            }`}
          >
            <BrandWordmark text={SITE_PROFILE.menuBrand} hoverKey={brandHoverKey} />
          </button>

          <nav className="hidden md:flex items-center gap-0.5 relative">
            {menus.map((menu) => (
              <div key={menu.label} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (switchedOnHoverRef.current === menu.label) {
                      switchedOnHoverRef.current = null
                      return
                    }
                    onSetOverlay?.(openMenu === menu.label ? null : `menu:${menu.label}`)
                  }}
                  onMouseEnter={() => {
                    if (openMenu && openMenu !== 'brand' && openMenu !== menu.label) {
                      switchedOnHoverRef.current = menu.label
                      onSetOverlay?.(`menu:${menu.label}`)
                    }
                  }}
                  onMouseLeave={() => {
                    if (switchedOnHoverRef.current === menu.label) {
                      switchedOnHoverRef.current = null
                    }
                  }}
                  className={`h-[20px] px-2 rounded text-[12.5px] transition-colors cursor-pointer ${
                    menu.bold ? 'font-semibold' : 'font-medium text-white/95'
                  } ${openMenu === menu.label ? 'bg-white/22' : 'hover:bg-white/16'}`}
                >
                  {menu.label}
                </button>

                <AnimatePresence>
                  {openMenu === menu.label && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -3, scale: 0.98 }}
                      transition={{ duration: 0.11 }}
                      className="os-popover absolute left-0 top-[24px] min-w-[214px] p-1 z-50"
                    >
                      {menu.isHelp && (
                        <div className="px-2 pt-1 pb-1.5 border-b border-[var(--pop-sep)] mb-1">
                          <input
                            type="text"
                            value={helpQuery}
                            onChange={(e) => setHelpQuery(e.target.value)}
                            placeholder="Search…"
                            autoFocus
                            className="w-full h-6 px-2 rounded-md text-[12px] bg-black/8 dark:bg-white/10 focus:outline-none"
                          />
                          {helpMatches.length > 0 && (
                            <div className="mt-1 space-y-0.5">
                              {helpMatches.map((m) => (
                                <button
                                  key={`${m.sub}-${m.label}`}
                                  type="button"
                                  onClick={() => {
                                    onOpenApp(m.app)
                                    setHelpQuery('')
                                    closeAllPanels()
                                  }}
                                  className="w-full px-2 py-1 rounded text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[#007aff] hover:text-white cursor-pointer"
                                >
                                  <span className="truncate">{m.label}</span>
                                  <span className="text-[10px] opacity-60 shrink-0">{m.sub}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      {menu.items.map((item, idx) =>
                        item.divider ? (
                          <div key={idx} className="my-1 h-px mx-2 bg-[var(--pop-sep)]" />
                        ) : (
                          <button
                            key={item.label}
                            type="button"
                            disabled={item.disabled}
                            onClick={() => {
                              if (item.disabled) return
                              closeAllPanels()
                              item.action?.()
                            }}
                            className={`w-full px-2.5 py-[4px] rounded-[6px] text-left text-[12.5px] flex items-center justify-between gap-4 transition-colors ${
                              item.disabled
                                ? 'opacity-40 cursor-default'
                                : 'hover:bg-[#007aff] hover:text-white cursor-pointer'
                            }`}
                          >
                            <span>{item.label}</span>
                            {item.shortcut && (
                              <span className="text-[11px] opacity-60">{item.shortcut}</span>
                            )}
                          </button>
                        )
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>
        </div>

        {/* Brand Dropdown */}
        <AnimatePresence>
          {openMenu === 'brand' && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -3, scale: 0.98 }}
              transition={{ duration: 0.11 }}
              className="os-popover absolute left-2.5 top-[28px] min-w-[210px] p-1 z-50"
            >
              <button
                type="button"
                onClick={() => {
                  onOpenApp('about')
                  closeAllPanels()
                }}
                className="w-full px-2.5 py-[4px] rounded-[6px] text-left text-[12.5px] hover:bg-[#007aff] hover:text-white cursor-pointer"
              >
                About {SITE_PROFILE.fullName}
              </button>
              <div className="my-1 h-px mx-2 bg-[var(--pop-sep)]" />
              <button
                type="button"
                onClick={() => {
                  onOpenApp('settings')
                  closeAllPanels()
                }}
                className="w-full px-2.5 py-[4px] rounded-[6px] text-left text-[12.5px] hover:bg-[#007aff] hover:text-white cursor-pointer"
              >
                System Settings…
              </button>
              <div className="my-1 h-px mx-2 bg-[var(--pop-sep)]" />
              <button
                type="button"
                onClick={() => {
                  closeAllPanels()
                  onLockScreen()
                }}
                className="w-full px-2.5 py-[4px] rounded-[6px] text-left text-[12.5px] hover:bg-[#007aff] hover:text-white cursor-pointer"
              >
                Lock Screen
              </button>
              <button
                type="button"
                onClick={() => {
                  closeAllPanels()
                  onLockScreen()
                }}
                className="w-full px-2.5 py-[4px] rounded-[6px] text-left text-[12.5px] hover:bg-[#007aff] hover:text-white cursor-pointer"
              >
                Restart…
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right: Work with me + Status Badge + Icons + Clock */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              closeAllPanels()
              onOpenApp('mail')
            }}
            className="hidden sm:inline-flex items-center h-[20px] px-2 rounded hover:bg-white/16 text-[12.5px] font-medium text-white/95 transition-colors cursor-pointer"
          >
            {SITE_PROFILE.workWithMeLabel}
          </button>

          {/* Delhi · IST Status Indicator (clean text on Menu Bar, no permanent pill border) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => onSetOverlay?.(statusOpen ? null : 'status')}
              className={`hidden lg:inline-flex items-center gap-1.5 h-[20px] px-2 rounded-[5px] text-[12px] font-medium text-white/95 transition-colors cursor-pointer ${
                statusOpen ? 'bg-white/18' : 'hover:bg-white/12'
              }`}
            >
              <span className="h-[6px] w-[6px] rounded-full bg-[#30d158] shadow-[0_0_6px_rgba(48,209,88,0.85)]" />
              <span>{SITE_PROFILE.statusLabel}</span>
            </button>

            <AnimatePresence>
              {statusOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  className="os-popover absolute right-0 top-[26px] w-[280px] p-3 z-50 space-y-2.5"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] opacity-60">
                      <span className="font-semibold uppercase tracking-wide">Meanwhile</span>
                      <span>{SITE_PROFILE.statusLabel}</span>
                    </div>
                    <div className="text-[13.5px] font-semibold mt-0.5">
                      {SITE_PROFILE.statusDetail}
                    </div>
                  </div>
                  <div className="os-tile rounded-[10px] p-2.5 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                      <Dumbbell className="h-3.5 w-3.5 text-[#007aff] dark:text-[#3898ff]" />
                      <span>{GYM_SPLIT_TITLE}</span>
                    </div>
                    <div className="space-y-1">
                      {GYM_SPLIT.map((g) => (
                        <div key={g.day} className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="font-semibold shrink-0">{g.day}</span>
                          <span className="opacity-65 text-right">{g.focus}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => onSetOverlay?.(controlCenterOpen ? null : 'controlCenter')}
            title="Wi-Fi"
            aria-label="Wi-Fi"
            className="hidden sm:flex h-[20px] px-1 rounded items-center justify-center hover:bg-white/16 cursor-pointer"
          >
            <Wifi className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onSetOverlay?.(controlCenterOpen ? null : 'controlCenter')}
            title="Battery · 100%"
            aria-label="Battery"
            className="hidden md:flex h-[20px] px-1.5 rounded-[5px] items-center justify-center hover:bg-white/12 cursor-pointer"
          >
            {/* Native macOS horizontal battery SVG */}
            <svg width="22" height="11" viewBox="0 0 22 11" fill="none" aria-hidden="true">
              <rect x="0.6" y="0.6" width="18.3" height="9.8" rx="2.6" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.1" />
              <rect x="2.2" y="2.2" width="15.1" height="6.6" rx="1.2" fill="currentColor" />
              <path d="M20.2 3.5V7.5C21 7.2 21.5 6.4 21.5 5.5C21.5 4.6 21 3.8 20.2 3.5Z" fill="currentColor" fillOpacity="0.6" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => {
              closeAllPanels()
              onOpenSpotlight()
            }}
            title="Spotlight Search"
            aria-label="Spotlight Search"
            className="h-[20px] px-1.5 rounded-[5px] flex items-center justify-center hover:bg-white/12 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" strokeWidth={2.1} />
          </button>

          <button
            type="button"
            onClick={() => onSetOverlay?.(controlCenterOpen ? null : 'controlCenter')}
            title="Control Centre"
            aria-label="Control Centre"
            aria-expanded={controlCenterOpen}
            className={`h-[20px] px-1.5 rounded-[5px] flex items-center justify-center transition-colors cursor-pointer ${
              controlCenterOpen ? 'bg-white/20' : 'hover:bg-white/12'
            }`}
          >
            {/* Authentic native macOS double-toggle pill Control Center SVG */}
            <svg width="15" height="14" viewBox="0 0 15 14" fill="none" aria-hidden="true">
              <rect x="0.75" y="1" width="13.5" height="5" rx="2.5" stroke="currentColor" strokeOpacity="0.92" strokeWidth="1.1" />
              <circle cx="10.7" cy="3.5" r="1.5" fill="currentColor" />
              <rect x="0.75" y="8" width="13.5" height="5" rx="2.5" stroke="currentColor" strokeOpacity="0.92" strokeWidth="1.1" />
              <circle cx="4.3" cy="10.5" r="1.5" fill="currentColor" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => {
              closeAllPanels()
              onToggleNotificationCenter()
            }}
            className="h-[20px] px-1.5 rounded hover:bg-white/16 text-[12px] font-medium tabular-nums whitespace-nowrap cursor-pointer"
            title="Notification Centre (IST)"
          >
            {formatISTClock(now)}
          </button>
        </div>
      </header>

      {/* Control Centre Dropdown */}
      <AnimatePresence>
        {controlCenterOpen && (
          <ControlCenter
            appearance={appearance}
            onToggleAppearance={onToggleAppearance}
            wallpaperMode={wallpaperMode}
            onSelectWallpaper={onSelectWallpaper}
            onToggleWallpaper={onToggleWallpaper}
            reduceMotion={reduceMotion}
            onToggleReduceMotion={onToggleReduceMotion}
            brightness={brightness}
            onBrightnessChange={onBrightnessChange}
            volume={volume}
            onVolumeChange={onVolumeChange}
            onShowToast={onShowToast}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
