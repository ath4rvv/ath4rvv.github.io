import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, ChevronUp, BookOpen, Dumbbell } from 'lucide-react'
import {
  RemindersIcon,
  TerminalIcon,
  MailIcon,
  MusicIcon,
  NotesIcon,
  SafariIcon,
} from './AppIcons'
import {
  SITE_PROFILE,
  WALLPAPERS,
  NOTIFICATIONS,
  NOW_READING,
  GYM_SPLIT_SHORT,
  GYM_SPLIT,
  NOTES_FOLDERS,
  SAFARI_BOOKMARKS,
  TERMINAL_SKILLS,
  MUSIC_ALBUMS,
} from '../data/siteData'

const NOTIF_ICON_MAP = {
  reminders: RemindersIcon,
  terminal: TerminalIcon,
  mail: MailIcon,
  music: MusicIcon,
  notes: NotesIcon,
  safari: SafariIcon,
}

function Wordmark({ text, className = '' }) {
  return (
    <span className={`font-wordmark inline-flex ${className}`}>
      {text.split('').map((ch, idx) => (
        <span key={idx} className="wordmark-letter">
          {ch}
        </span>
      ))}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 LockScreen                                 */
/* -------------------------------------------------------------------------- */

export function LockScreen({ locked, isPhone, onUnlock }) {
  const [now, setNow] = useState(() => new Date())
  const unlockingRef = useRef(false)
  const touchStartYRef = useRef(null)

  const triggerUnlock = useCallback(() => {
    if (!locked || unlockingRef.current) return
    unlockingRef.current = true
    onUnlock()
  }, [locked, onUnlock])

  useEffect(() => {
    if (locked) unlockingRef.current = false
  }, [locked])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!locked) return
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return
      e.preventDefault()
      triggerUnlock()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [locked, triggerUnlock])

  const handleWheel = (e) => {
    if (Math.abs(e.deltaY) >= 24) triggerUnlock()
  }

  const handleTouchStart = (e) => {
    touchStartYRef.current = e.touches?.[0]?.clientY ?? null
  }

  const handleTouchEnd = (e) => {
    if (touchStartYRef.current === null) return
    const endY = e.changedTouches?.[0]?.clientY
    const startY = touchStartYRef.current
    touchStartYRef.current = null
    if (typeof endY === 'number' && startY - endY >= 40) {
      triggerUnlock()
    }
  }
  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now)

  const visibleNotifs = isPhone ? NOTIFICATIONS.slice(0, 3) : NOTIFICATIONS

  const nightWp = WALLPAPERS.find((w) => w.id === 'night') ?? WALLPAPERS[0]
  return (
    <motion.div
      initial={false}
      animate={{ y: locked ? '0%' : '-104%' }}
      transition={{ duration: 0.75, ease: [0.7, 0, 0.2, 1] }}
      onClick={triggerUnlock}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-between px-6 py-12 text-white select-none cursor-pointer ${
        locked ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(8,6,30,0.55), rgba(8,6,30,0.18) 45%, rgba(8,6,30,0.68)), url('${nightWp.src}'), ${nightWp.fallbackGradient}`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="flex flex-col items-center text-center mt-6 sm:mt-10">
        <div className="text-[14px] sm:text-[15px] font-medium text-white/85 tracking-wide">
          {dateLabel} · {SITE_PROFILE.locationFooter}
        </div>
        <h1 className="mt-4 text-[48px] sm:text-[74px] leading-none">
          <Wordmark text={SITE_PROFILE.brand} />
        </h1>
        <p className="font-editorial mt-3 text-[22px] sm:text-[28px] text-white/92">
          {SITE_PROFILE.tagline}
        </p>
      </div>

      <div className="w-full max-w-[390px] space-y-2.5 my-6">
        {visibleNotifs.map((n) => {
          const NotifIcon = NOTIF_ICON_MAP[n.icon] ?? SafariIcon
          return (
            <div
              key={n.id}
              className="rounded-[18px] px-3.5 py-2.5 border border-white/18 bg-white/14 backdrop-blur-2xl shadow-[0_8px_24px_rgba(0,0,0,0.28)] flex items-start gap-3"
            >
              <div className="w-9 h-9 shrink-0 mt-0.5 drop-shadow-[0_3px_6px_rgba(0,0,0,0.3)]">
                <NotifIcon className="w-full h-full" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold truncate">{n.title}</span>
                  <span className="text-[11px] text-white/60 shrink-0 tabular-nums">{n.time}</span>
                </div>
                <div className="text-[12px] text-white/80 leading-snug mt-0.5">{n.body}</div>
              </div>
            </div>
          )
        })}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          triggerUnlock()
        }}
        className="flex flex-col items-center gap-1.5 text-white/85 hover:text-white transition-colors cursor-pointer"
      >
        <ChevronUp className="h-5 w-5 animate-bounce" />
        <span className="text-[12.5px] font-medium tracking-wide">
          {isPhone ? 'Tap, swipe up, or scroll to unlock' : 'Click, scroll, or press any key to unlock'}
        </span>
      </button>
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/*                               SpotlightModal                               */
/* -------------------------------------------------------------------------- */

export function SpotlightModal({ open, onClose, onOpenApp }) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)

  const catalog = useMemo(() => {
    const apps = [
      { id: 'app-finder', label: 'Finder', sub: 'Application · Files & folders', app: 'finder' },
      { id: 'app-safari', label: 'Safari', sub: 'Application · Profiles & links', app: 'safari' },
      { id: 'app-projects', label: 'Projects', sub: 'Application · Builds & experiments', app: 'projects' },
      { id: 'app-terminal', label: 'Terminal', sub: 'Application · CLI & skills', app: 'terminal' },
      { id: 'app-notes', label: 'Notes', sub: 'Application · Writing & logs', app: 'notes' },
      { id: 'app-music', label: 'Music', sub: 'Application · Albums & playlists', app: 'music' },
      { id: 'app-reminders', label: 'Reminders', sub: 'Application · Gym & study lists', app: 'reminders' },
      { id: 'app-mail', label: 'Mail', sub: 'Application · Say hi', app: 'mail' },
      { id: 'app-trash', label: 'Trash', sub: 'Application · Deleted items', app: 'trash' },
      { id: 'app-settings', label: 'System Settings', sub: 'Preferences', app: 'settings' },
    ]
    const notes = NOTES_FOLDERS.flatMap((f) =>
      f.notes.map((n) => ({ id: `note-${n.id}`, label: n.title, sub: `Note · ${f.label}`, app: 'notes' }))
    )
    const projects = SAFARI_BOOKMARKS.map((b) => ({
      id: `proj-${b.id}`,
      label: b.name,
      sub: `Profile · ${b.subtitle}`,
      app: 'safari',
    }))
    const skills = TERMINAL_SKILLS.map((s) => ({
      id: `skill-${s.name}`,
      label: s.name,
      sub: `Skill · ${s.stack}`,
      app: 'terminal',
    }))
    const music = MUSIC_ALBUMS.map((a) => ({
      id: `music-${a.id}`,
      label: a.title,
      sub: `Album · ${a.artist}`,
      app: 'music',
    }))
    return [...apps, ...projects, ...notes, ...skills, ...music]
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return catalog.slice(0, 8)
    return catalog
      .filter((item) => item.label.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q))
      .slice(0, 10)
  }, [catalog, query])

  const clampedIdx = results.length === 0 ? 0 : Math.min(activeIdx, results.length - 1)

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((i) => (results.length ? (i + 1) % results.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
    } else if (e.key === 'Enter' && results[clampedIdx]) {
      e.preventDefault()
      onOpenApp(results[clampedIdx].app)
      setQuery('')
      setActiveIdx(0)
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/15 flex items-start justify-center pt-[16vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="os-popover w-full max-w-[540px] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 os-hairline-b">
              <Search className="h-5 w-5 opacity-55 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIdx(0)
                }}
                onKeyDown={handleKeyDown}
                placeholder="Spotlight Search — apps, notes, profiles, skills, music…"
                autoFocus
                className="flex-1 bg-transparent text-[16px] focus:outline-none placeholder:opacity-50"
              />
            </div>
            <div className="max-h-[320px] overflow-auto p-1.5 os-scroll">
              {results.length === 0 ? (
                <div className="py-8 text-center text-[13px] opacity-55">
                  No results for “{query}”
                </div>
              ) : (
                results.map((item, idx) => {
                  const selected = idx === clampedIdx
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        onOpenApp(item.app)
                        setQuery('')
                        setActiveIdx(0)
                        onClose()
                      }}
                      className={`w-full px-3 py-2 rounded-[9px] text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        selected ? 'bg-[#007aff] text-white' : 'hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                    >
                      <span className="font-medium text-[13px] truncate">{item.label}</span>
                      <span
                        className={`text-[11.5px] truncate ${
                          selected ? 'opacity-90' : 'opacity-60'
                        }`}
                      >
                        {item.sub}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* -------------------------------------------------------------------------- */
/*     NotificationCenter — Transparent Floating Column of Frosted Cards      */
/* -------------------------------------------------------------------------- */

export function NotificationCenter({ open, onClose, onOpenApp }) {
  const [now] = useState(() => new Date())
  const year = now.getFullYear()
  const month = now.getMonth()
  const today = now.getDate()
  const weekdayUpper = now.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
  }).toUpperCase()
  const monthShort = now.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    month: 'short',
  })
  const fullDateHeader = now.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ x: 380, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 380, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          style={{
            background: 'transparent',
            backdropFilter: 'none',
            WebkitBackdropFilter: 'none',
            border: 'none',
            boxShadow: 'none',
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto fixed top-[28px] right-0 bottom-[78px] z-[62] w-[368px] overflow-y-auto os-scroll px-5 pt-2 pb-10 space-y-[8px] select-none"
        >
            {/* Subtle Floating Date Header directly over wallpaper */}
            <div className="os-nc-date-head px-1.5 pb-0.5 text-[12px] font-semibold text-white/95 tracking-tight">
              {fullDateHeader} · {SITE_PROFILE.locationFooter}
            </div>

            {/* Two-Column macOS Calendar Widget Card */}
            <div className="os-nc-card p-3 grid grid-cols-[96px_minmax(0,1fr)] gap-2.5 items-center">
              <div className="flex flex-col justify-between h-full py-0.5 pr-2 os-hairline-r">
                <div>
                  <div className="text-[10px] font-bold tracking-[0.06em] text-[#ff3b30]">
                    {weekdayUpper}
                  </div>
                  <div className="text-[36px] font-light leading-none tracking-[-0.04em] mt-0.5 tabular-nums">
                    {today}
                  </div>
                </div>
                <div className="mt-1.5 flex flex-col items-start gap-0.5">
                  <div className="text-[10.5px] opacity-55 font-medium">
                    {monthShort} {year}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenApp?.('mail')
                    }}
                    className="text-[10.5px] font-medium text-[#007aff] dark:text-[#3898ff] hover:underline underline-offset-2 cursor-pointer"
                  >
                    {SITE_PROFILE.workWithMeLabel}
                  </button>
                </div>
              </div>

              <div>
                <div className="grid grid-cols-7 gap-0.5 text-center text-[9px] font-semibold opacity-45 mb-0.5">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <div key={i}>{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-y-[1px] text-center text-[10px] font-medium tabular-nums">
                  {cells.map((day, idx) => (
                    <div
                      key={idx}
                      className={`h-[17px] w-[17px] mx-auto flex items-center justify-center rounded-full ${
                        day === today
                          ? 'bg-[#ff3b30] text-white font-bold shadow-[0_1px_4px_rgba(255,59,48,0.4)]'
                          : day
                            ? 'opacity-82'
                            : ''
                      }`}
                    >
                      {day ?? ''}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating Status / 4-Day Split Widget Card */}
            <div className="os-nc-card p-2.5 space-y-1.5">
              <div className="flex items-center justify-between px-0.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold opacity-75">
                  <Dumbbell className="h-3.5 w-3.5 text-[#007aff] dark:text-[#3898ff]" />
                  <span>{SITE_PROFILE.statusLabel}</span>
                </div>
                <span className="text-[10px] opacity-55">{GYM_SPLIT_SHORT}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {GYM_SPLIT.map((g) => (
                  <div
                    key={g.id ?? g.day}
                    className="rounded-[9px] bg-black/[0.045] dark:bg-white/[0.08] px-2 py-1"
                  >
                    <div className="text-[11px] font-semibold leading-tight">{g.day}</div>
                    <div className="text-[9.5px] opacity-65 mt-0.5 whitespace-nowrap truncate">
                      {g.focus}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Individual Floating Notification Cards with Left App Icons */}
            <div className="space-y-[6px]">
              <div className="os-nc-date-head px-1.5 pt-1 text-[11px] font-semibold text-white/90 tracking-tight">
                Notifications
              </div>
              {NOTIFICATIONS.map((n) => {
                const NotifIcon = NOTIF_ICON_MAP[n.icon] ?? SafariIcon
                const targetApp = n.icon || n.app?.toLowerCase() || 'finder'
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenApp?.(targetApp)
                    }}
                    className="os-nc-card w-full text-left px-2.5 py-2 flex items-start gap-2.5 cursor-pointer transition-transform duration-100 hover:brightness-[1.03] active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff]"
                  >
                    <div className="w-[30px] h-[30px] shrink-0 mt-0.5">
                      <NotifIcon className="w-full h-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[12px] font-semibold leading-tight truncate">
                          {n.title}
                        </span>
                        <span className="text-[10px] opacity-50 shrink-0 tabular-nums">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-75 leading-[1.3] mt-0.5 line-clamp-2">
                        {n.body}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Floating Now Reading Widget Card */}
            <div className="os-nc-card p-2.5">
              <div className="flex items-center justify-between text-[10.5px] font-semibold opacity-70">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
                  {NOW_READING.title}
                </span>
                <span className="tabular-nums opacity-75">{NOW_READING.progress}%</span>
              </div>
              <div className="text-[12.5px] font-semibold mt-0.5">{NOW_READING.book}</div>
              <div className="text-[10.5px] opacity-60">{NOW_READING.author}</div>
              <div className="mt-1.5 h-[4px] rounded-full bg-black/10 dark:bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-[#007aff] dark:bg-[#3898ff] rounded-full"
                  style={{ width: `${NOW_READING.progress}%` }}
                />
              </div>
            </div>
          </motion.aside>
      )}
    </AnimatePresence>
  )
}
