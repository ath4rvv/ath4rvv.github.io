import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, animate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Search,
  LayoutGrid,
  Monitor,
  Layers,
  Compass,
  Link2,
  X,
  Database,
  GitBranch,
  Clock,
  BarChart2,
  Code2,
  Shield,
  Palette,
  Terminal,
  Pause,
  RotateCcw,
  FileText,
  Download,
  HardDrive,
  ExternalLink,
  ArrowUpRight,
  Copy,
  Lock,
  Check,
  Disc3,
  Mic,
  Play,
  AlertCircle,
  Sparkles,
  Sun,
  Moon,
  Accessibility,
  Sliders,
  Image as ImageIcon,
  Share,
  BookOpen,
  Folder,
  Plus,
  RotateCw,
  List,
  Dumbbell,
  PanelLeft,
  Star,
} from 'lucide-react'
import { preloadWallpaper } from '../utils/wallpaperTheme'
import { useWindowChrome } from './MacWindow'
import BrandWordmark from './BrandWordmark'
import {
  FinderIcon,
  SafariIcon,
  ProjectsIcon,
  TerminalIcon,
  NotesIcon,
  MusicIcon,
  RemindersIcon,
  MailIcon,
  FolderIcon,
  TextFileIcon,
  PdfFileIcon,
  SkillsIcon,
  TrashIcon,
  SettingsIcon,
  SocialBrandIcon,
} from './AppIcons'
import {
  SITE_PROFILE,
  WALLPAPERS,
  getWallpaperById,
  getWallpaperTone,
  FINDER_RESUME_TOAST,
  ABOUT_SPECS,
  ABOUT_COPYRIGHT,
  APP_ABOUT,
  SAFARI_LEDE,
  SAFARI_URL_LABEL,
  SAFARI_BOOKMARKS,
  PROJECTS_ITEMS,
  findProjectBySlug,
  TERMINAL_CONFIG,
  TERMINAL_INTRO_COMMENTS,
  TERMINAL_ABOUT_TXT,
  TERMINAL_SKILLS,
  NOTES_LEDE,
  NOTES_FOLDERS,
  slugify,
  findNoteBySlug,
  MUSIC_LEDE,
  MUSIC_ALBUMS,
  REMINDERS_WINDOW_TITLE,
  REMINDERS_INTRO,
  REMINDER_LISTS,
  MAIL_CONFIG,
  MAIL_TOPICS,
  TRASH_EMPTY_MESSAGE,
  TRASH_ITEMS,
} from '../data/siteData'

function AlbumCoverArt({ album, className = '' }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${album.gradient} ${className}`}>
      {!failed && album.cover && (
        <img
          src={album.cover}
          alt={`${album.title} cover`}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          loading="lazy"
          decoding="async"
        />
      )}
      {failed && (
        <div className="h-full w-full flex flex-col justify-end p-3 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.28),transparent_55%)]">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-white/90">
            {album.year}
          </span>
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Finder                                   */
/* -------------------------------------------------------------------------- */

const FINDER_SECTIONS = {
  applications: {
    label: 'Applications',
    group: 'favourites',
    icon: LayoutGrid,
    items: [
      { id: 'safari', name: 'Safari', Icon: SafariIcon, action: 'safari' },
      { id: 'projects', name: 'Projects', Icon: ProjectsIcon, action: 'projects' },
      { id: 'terminal', name: 'Terminal', Icon: TerminalIcon, action: 'terminal' },
      { id: 'notes', name: 'Notes', Icon: NotesIcon, action: 'notes' },
      { id: 'music', name: 'Music', Icon: MusicIcon, action: 'music' },
      { id: 'reminders', name: 'Reminders', Icon: RemindersIcon, action: 'reminders' },
      { id: 'mail', name: 'Mail', Icon: MailIcon, action: 'mail' },
      { id: 'settings', name: 'Settings', Icon: SettingsIcon, action: 'settings' },
    ],
  },
  desktop: {
    label: 'Desktop',
    group: 'favourites',
    icon: Monitor,
    items: [
      { id: 'socials', name: 'Socials', Icon: FolderIcon, action: 'safari' },
      { id: 'about-txt', name: 'About.txt', Icon: TextFileIcon, action: 'notes' },
      { id: 'skills', name: 'Skills', Icon: SkillsIcon, action: 'terminal' },
    ],
  },
  documents: {
    label: 'Documents',
    group: 'favourites',
    icon: FileText,
    items: [
      { id: 'resume', name: 'Resume.pdf', Icon: PdfFileIcon, action: 'about', toast: FINDER_RESUME_TOAST },
      { id: 'about-doc', name: 'About.txt', Icon: TextFileIcon, action: 'notes' },
      { id: 'devlog', name: 'Dev Log', Icon: FolderIcon, action: 'notes' },
    ],
  },
  downloads: {
    label: 'Downloads',
    group: 'favourites',
    icon: Download,
    items: [],
  },
  machd: {
    label: 'Macintosh HD',
    group: 'locations',
    icon: HardDrive,
    items: [
      { id: 'apps-dir', name: 'Applications', Icon: FolderIcon, folder: 'applications' },
      { id: 'desk-dir', name: 'Desktop', Icon: FolderIcon, folder: 'desktop' },
      { id: 'docs-dir', name: 'Documents', Icon: FolderIcon, folder: 'documents' },
      { id: 'dl-dir', name: 'Downloads', Icon: FolderIcon, folder: 'downloads' },
    ],
  },
}

export function FinderApp({ isDark, onOpenApp, onOpenSpotlight, onShowToast, initialSection = 'applications' }) {
  const chrome = useWindowChrome()
  const [history, setHistory] = useState([initialSection])
  const [historyIdx, setHistoryIdx] = useState(0)
  const [selectedId, setSelectedId] = useState(null)

  const currentKey = history[historyIdx] ?? 'applications'
  const current = FINDER_SECTIONS[currentKey] ?? FINDER_SECTIONS.applications

  const navigateTo = (key) => {
    if (!FINDER_SECTIONS[key] || key === currentKey) return
    const next = [...history.slice(0, historyIdx + 1), key]
    setHistory(next)
    setHistoryIdx(next.length - 1)
    setSelectedId(null)
  }

  const openItem = (item) => {
    if (item.folder) navigateTo(item.folder)
    else if (item.action) {
      onOpenApp(item.action)
      if (item.toast) onShowToast?.(item.toast)
    }
  }

  const canBack = historyIdx > 0
  const canForward = historyIdx < history.length - 1
  const favourites = Object.entries(FINDER_SECTIONS).filter(([, s]) => s.group === 'favourites')
  const locations = Object.entries(FINDER_SECTIONS).filter(([, s]) => s.group === 'locations')

  const renderNavItem = ([key, section]) => {
    const NavIcon = section.icon
    const active = currentKey === key
    return (
      <button
        key={key}
        type="button"
        onClick={() => navigateTo(key)}
        style={{
          color: 'var(--sbar-fg)',
          background: active
            ? isDark
              ? 'rgba(255, 255, 255, 0.11)'
              : 'rgba(0, 0, 0, 0.08)'
            : undefined,
        }}
        className={`w-full px-2.5 py-[6px] rounded-[7px] flex items-center gap-2 text-left text-[12.5px] font-medium transition-colors cursor-pointer ${
          active ? '' : 'hover:bg-black/[0.045] dark:hover:bg-white/[0.07]'
        }`}
      >
        <NavIcon
          className={`h-[15px] w-[15px] shrink-0 ${
            isDark ? 'text-[#3898ff]' : 'text-[#007aff]'
          }`}
          strokeWidth={1.8}
        />
        <span className="truncate">{section.label}</span>
      </button>
    )
  }

  return (
    <div className="flex h-full w-full overflow-hidden">
      {!chrome?.isPhone && (
        <aside className="os-finder-sidebar os-hairline-r w-[210px] shrink-0 flex flex-col select-none">
          <div
            onPointerDown={chrome?.onDragStart}
            onDoubleClick={chrome?.onDoubleClick}
            className={`h-[52px] px-[20px] flex items-center shrink-0 ${
              chrome?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
            }`}
          >
            {chrome?.trafficLights}
          </div>

          <nav className="flex-1 px-2.5 pb-3 overflow-auto os-scroll space-y-4">
            <div>
              <div
                className="px-2.5 pb-1 text-[10.5px] font-semibold tracking-wide"
                style={{ color: 'var(--sbar-muted)' }}
              >
                Favourites
              </div>
              <div className="space-y-0.5">{favourites.map(renderNavItem)}</div>
            </div>
            <div>
              <div
                className="px-2.5 pb-1 text-[10.5px] font-semibold tracking-wide"
                style={{ color: 'var(--sbar-muted)' }}
              >
                Locations
              </div>
              <div className="space-y-0.5">{locations.map(renderNavItem)}</div>
            </div>
          </nav>
        </aside>
      )}

      <div
        className="flex-1 flex flex-col min-w-0"
        style={{ background: 'var(--win-bg)', color: 'var(--win-fg)' }}
      >
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          style={{ background: 'var(--win-bar)' }}
          className={`os-win-topbar os-hairline-b h-[52px] px-4 flex items-center justify-between gap-3 shrink-0 select-none ${
            chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className="flex items-center gap-0.5"
              onPointerDown={(e) => e.stopPropagation()}
              onDoubleClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                disabled={!canBack}
                onClick={() => canBack && setHistoryIdx((i) => i - 1)}
                aria-label="Back"
                className={`h-7 w-7 rounded-md flex items-center justify-center ${
                  canBack ? 'hover:bg-black/8 dark:hover:bg-white/10 cursor-pointer' : 'opacity-30 cursor-default'
                }`}
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
              </button>
              <button
                type="button"
                disabled={!canForward}
                onClick={() => canForward && setHistoryIdx((i) => i + 1)}
                aria-label="Forward"
                className={`h-7 w-7 rounded-md flex items-center justify-center ${
                  canForward ? 'hover:bg-black/8 dark:hover:bg-white/10 cursor-pointer' : 'opacity-30 cursor-default'
                }`}
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
            <h2 className="text-[15px] font-semibold tracking-tight truncate ml-1">
              {current.label}
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenSpotlight}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Open Spotlight Search"
            className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/8 dark:hover:bg-white/10 opacity-75 hover:opacity-100 cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>

        <div
          className="flex-1 overflow-auto p-5 os-scroll"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedId(null)
          }}
        >
          {current.items.length === 0 ? (
            <div className="h-full flex items-center justify-center text-[13px]" style={{ color: 'var(--win-sec)' }}>
              Empty folder
            </div>
          ) : (
            <div
              className="grid gap-x-5 gap-y-6 content-start justify-start min-h-full"
              style={{ gridTemplateColumns: 'repeat(auto-fill, 100px)' }}
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setSelectedId(null)
              }}
            >
              {current.items.map((item) => {
                const ItemIcon = item.Icon
                const selected = selectedId === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedId(item.id)
                      if (chrome?.isPhone) openItem(item)
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      if (!chrome?.isPhone) openItem(item)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') openItem(item)
                    }}
                    className="group flex flex-col items-center gap-1.5 cursor-default focus:outline-none select-none"
                  >
                    <div
                      className={`p-1.5 rounded-[12px] transition-colors ${
                        selected
                          ? 'bg-black/[0.08] dark:bg-white/[0.12]'
                          : 'group-hover:bg-black/[0.035] dark:group-hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="w-[62px] h-[62px] transition-transform duration-150 group-hover:scale-[1.03]">
                        <ItemIcon className="w-full h-full" />
                      </div>
                    </div>
                    <span
                      className={`text-[12px] font-medium leading-tight text-center px-1.5 py-[1px] rounded-[4px] truncate max-w-full ${
                        selected ? 'bg-[#007aff] text-white' : ''
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div
          className="os-hairline-t h-[24px] px-4 flex items-center justify-center text-[11.5px] shrink-0 select-none"
          style={{ color: 'var(--win-sec)' }}
        >
          {current.items.length} {current.items.length === 1 ? 'item' : 'items'}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*     Safari (Unified 44px Toolbar + Tab Bar + Profiles / Where to find me)  */
/* -------------------------------------------------------------------------- */

const SAFARI_BRAND_GLOW = {
  github: 'bg-[radial-gradient(circle_at_85%_15%,rgba(100,116,139,0.2),transparent_62%)]',
  linkedin: 'bg-[radial-gradient(circle_at_85%_15%,rgba(10,102,194,0.2),transparent_62%)]',
  x: 'bg-[radial-gradient(circle_at_85%_15%,rgba(24,24,27,0.12),transparent_62%)]',
  instagram:
    'bg-[radial-gradient(circle_at_85%_15%,rgba(225,48,108,0.18),rgba(247,119,55,0.08)_42%,transparent_72%)]',
}

const SAFARI_PINNED_NOTE_SLUG = 'building-a-study-tracker-that-doesnt-actually-suck'
const SAFARI_TILE_SPRING = { type: 'spring', stiffness: 460, damping: 32, mass: 0.7 }

export function SafariApp({ isFocused = false, onOpenSpotlight, onShowToast }) {
  const chrome = useWindowChrome()
  const [refreshTick, setRefreshTick] = useState(0)
  const [copiedUrl, setCopiedUrl] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const copyTimerRef = useRef(null)
  const emailCopyTimerRef = useRef(null)

  const readingListMatch = useMemo(() => {
    const exact = findNoteBySlug(SAFARI_PINNED_NOTE_SLUG)
    if (exact) return exact
    const fallbackNote = NOTES_FOLDERS[0]?.notes[0]
    if (!fallbackNote) return null
    return { folderId: NOTES_FOLDERS[0].id, noteId: fallbackNote.id, note: fallbackNote }
  }, [])

  const readingListHref = readingListMatch
    ? `#notes/${slugify(readingListMatch.note.title)}`
    : '#notes'

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      if (emailCopyTimerRef.current) clearTimeout(emailCopyTimerRef.current)
    }
  }, [])

  const handleCopyUrl = useCallback(() => {
    navigator.clipboard?.writeText(SITE_PROFILE.domainUrl).catch(() => {})
    setCopiedUrl(true)
    onShowToast?.(`Copied ${SAFARI_URL_LABEL}`)
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => setCopiedUrl(false), 1600)
  }, [onShowToast])

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText(SITE_PROFILE.email).catch(() => {})
    setCopiedEmail(true)
    onShowToast?.(`Copied ${SITE_PROFILE.email}`)
    if (emailCopyTimerRef.current) clearTimeout(emailCopyTimerRef.current)
    emailCopyTimerRef.current = setTimeout(() => setCopiedEmail(false), 1800)
  }, [onShowToast])

  // Keyboard shortcuts: 1-4 (open profiles) & C (copy email) strictly while Safari is focused & overlays are closed
  useEffect(() => {
    if (!isFocused) return
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const target = e.target
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return
      }
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        const idx = Number(e.key) - 1
        const site = SAFARI_BOOKMARKS[idx]
        if (!site) return
        e.preventDefault()
        window.open(site.url, '_blank', 'noopener,noreferrer')
        onShowToast?.(`Opening ${site.name}…`)
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault()
        handleCopyEmail()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleCopyEmail, isFocused, onShowToast])

  const handleCardPointerMove = useCallback((e) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }, [])

  const primaryProfile = SAFARI_BOOKMARKS[0] ?? null
  const secondaryProfiles = SAFARI_BOOKMARKS.slice(1, 4)

  const surfaceTileClass =
    'group relative overflow-hidden rounded-[18px] border border-black/[0.075] bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.03),0_8px_24px_-12px_rgba(0,0,0,0.08)] transition-[border-color,box-shadow,background-color] duration-200 hover:border-black/[0.13] hover:bg-white hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_6px_rgba(0,0,0,0.04),0_14px_30px_-12px_rgba(0,0,0,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f5f7] touch-manipulation'

  const cursorSpotlightClass =
    'pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(280px_circle_at_var(--mx,50%)_var(--my,50%),rgba(0,0,0,0.028),transparent_65%)]'

  const keycapClass =
    'inline-flex items-center justify-center rounded-[5px] border border-black/[0.12] border-b-black/[0.22] bg-gradient-to-b from-white to-[#f1f1f4] font-mono-os text-[10px] font-medium leading-none text-[#4b4b52] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_1px_1px_rgba(0,0,0,0.06)]'

  const focusBtnClass =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff]/70 touch-manipulation'

  const cardEnter = (index) => ({
    initial: { opacity: 0, y: 6 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        opacity: { duration: 0.22, delay: index * 0.03, ease: [0.22, 1, 0.36, 1] },
        y: { ...SAFARI_TILE_SPRING, delay: index * 0.03 },
      },
    },
  })

  return (
    <div
      className="h-full w-full min-w-0 flex flex-col overflow-hidden bg-[#f5f5f7] text-[#1d1d1f]"
    >
      {/* Unified 44px macOS Safari Toolbar */}
      <div
        onPointerDown={chrome?.onDragStart}
        onDoubleClick={chrome?.onDoubleClick}
        style={{ background: 'var(--win-bar)' }}
        className={`os-win-topbar os-hairline-b h-[44px] px-3 sm:px-4 flex items-center gap-2 sm:gap-2.5 shrink-0 select-none ${
          chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {chrome?.trafficLights}
          <div
            className="hidden sm:flex items-center gap-0.5"
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Sidebar"
              title="Bookmarks"
              className={`h-7 w-7 rounded-md flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-black/6 cursor-pointer ${focusBtnClass}`}
            >
              <PanelLeft className="h-[15px] w-[15px]" strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled
              aria-label="Back"
              className="h-7 w-6 rounded-md flex items-center justify-center opacity-28 cursor-default"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled
              aria-label="Forward"
              className="h-7 w-6 rounded-md flex items-center justify-center opacity-25 cursor-default"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Wide centered URL pill */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex-1 min-w-0 max-w-[500px] mx-auto h-[26px] px-2.5 sm:px-3 rounded-[8px] flex items-center justify-center gap-1.5 text-[12px] shadow-[0_0_0_0.5px_var(--win-sep)]"
          style={{ background: 'var(--fill)', color: 'var(--win-sec)' }}
        >
          <Lock className="h-3 w-3 opacity-60 shrink-0" aria-hidden="true" />
          <span className="truncate font-medium font-sans tracking-[-0.01em]">{SAFARI_URL_LABEL}</span>
        </div>

        <div
          className="flex items-center gap-0.5 sm:gap-1 shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onOpenSpotlight?.()}
            aria-label="Open Spotlight Search"
            title="Search (⌘K)"
            className={`h-[26px] px-2 rounded-[7px] flex items-center gap-1.5 border border-black/[0.09] bg-black/[0.03] hover:bg-black/[0.065] text-[11.5px] opacity-85 hover:opacity-100 transition-colors cursor-pointer ${focusBtnClass}`}
          >
            <Search className="h-3 w-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <kbd className={`hidden sm:inline-flex h-[16px] px-1 ${keycapClass}`}>⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            aria-label="Reload"
            title="Reload"
            className={`h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 opacity-70 hover:opacity-100 cursor-pointer ${focusBtnClass}`}
          >
            <RotateCw
              className={`h-3.5 w-3.5 transition-transform duration-300 ${
                refreshTick % 2 === 1 ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={handleCopyUrl}
            aria-label="Share link"
            title={copiedUrl ? `Copied ${SAFARI_URL_LABEL}` : 'Copy link'}
            className={`h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 opacity-70 hover:opacity-100 cursor-pointer ${focusBtnClass}`}
          >
            {copiedUrl ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Share className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={handleCopyUrl}
            aria-label="New tab"
            title="New Tab"
            className={`hidden sm:flex h-7 w-7 rounded-md items-center justify-center hover:bg-black/6 opacity-70 hover:opacity-100 cursor-pointer ${focusBtnClass}`}
          >
            <Plus className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Authentic 30px Safari Tab Bar directly beneath toolbar */}
      <div
        className="os-hairline-b h-[30px] px-2 flex items-center gap-1 shrink-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none"
        style={{ background: 'var(--win-bar)' }}
      >
        <div
          className="flex-1 min-w-[116px] h-[22px] px-2.5 rounded-[6px] flex items-center justify-center gap-1.5 text-[11.5px] font-semibold font-sans tracking-[-0.01em] shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_0.5px_var(--win-sep)] shrink-0"
          style={{ background: 'var(--win-bg)', color: 'var(--win-fg)' }}
        >
          <Star className="h-3 w-3 opacity-70 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span className="truncate">Start Page</span>
        </div>

        {SAFARI_BOOKMARKS.map((site) => (
          <a
            key={`tab-${site.id}`}
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex-1 min-w-[92px] h-[22px] px-2.5 rounded-[6px] flex items-center justify-center gap-1.5 text-[11.5px] font-medium font-sans tracking-[-0.01em] opacity-75 hover:opacity-100 hover:bg-black/[0.05] transition-colors shrink-0 ${focusBtnClass}`}
            style={{ color: 'var(--win-fg)' }}
          >
            <span className="w-[14px] h-[14px] shrink-0 flex items-center justify-center" aria-hidden="true">
              <SocialBrandIcon id={site.id} className="w-full h-full" />
            </span>
            <span className="truncate">{site.name}</span>
          </a>
        ))}
      </div>

      {/* Layered Sequoia Start Page Canvas (Apple/Linear tonal restraint + editorial Bento grid) */}
      <div className="relative flex-1 min-h-0 overflow-y-auto overflow-x-hidden os-scroll bg-[radial-gradient(ellipse_70%_45%_at_50%_-10%,rgba(255,255,255,0.8),transparent_65%)]">
        <div className="max-w-[820px] mx-auto px-4 sm:px-8 py-5 sm:py-6 space-y-4 sm:space-y-5 w-full min-w-0">
          {/* Editorial Heading */}
          <header className="flex items-baseline justify-between gap-4 min-w-0">
            <div className="min-w-0">
              <h2 className="text-[28px] sm:text-[31px] font-bold tracking-[-0.032em] leading-[1.06] text-[#1d1d1f] antialiased [text-wrap:balance]">
                Profiles
              </h2>
              <p className="font-editorial text-[19px] sm:text-[21px] leading-[1.3] mt-0.5 text-[#525252]">
                {SAFARI_LEDE}
              </p>
            </div>
            <div className="hidden sm:inline-flex items-center gap-1.5 font-sans text-[11.5px] font-medium tracking-[-0.005em] antialiased text-[#525252] shrink-0 select-none">
              <kbd className={`h-[19px] px-1.5 ${keycapClass}`}>1–4</kbd>
              <span>open</span>
              <span className="text-[#5c5c63]/60 mx-0.5" aria-hidden="true">·</span>
              <kbd className={`h-[19px] min-w-[19px] px-1 ${keycapClass}`}>C</kbd>
              <span>email</span>
            </div>
          </header>

          {/* Asymmetric Editorial Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 w-full min-w-0">
            {/* Row 1 Left: Identity / Status Tile (7 cols) — balanced content density eliminates vertical void */}
            <motion.div
              {...cardEnter(0)}
              onPointerMove={handleCardPointerMove}
              className={`sm:col-span-7 p-5 flex flex-col justify-between gap-4 min-w-0 ${surfaceTileClass}`}
            >
              <div aria-hidden="true" className={cursorSpotlightClass} />
              <div className="relative space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
                  <div className="font-wordmark text-[28px] tracking-[-0.045em] leading-none text-[#1d1d1f]">
                    {SITE_PROFILE.brand}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-black/[0.08] bg-black/[0.03] font-sans text-[11.5px] font-medium tracking-[-0.005em] antialiased text-[#2c2c2e] shrink-0 whitespace-nowrap">
                    <span
                      aria-hidden="true"
                      className="h-[6px] w-[6px] rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]"
                    />
                    <span>Currently: JEE mode</span>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <p className="font-sans text-[14px] font-medium leading-[1.4] tracking-[-0.014em] antialiased text-[#1d1d1f]">
                    {SITE_PROFILE.tagline}
                  </p>
                  <p className="font-sans text-[13px] leading-[1.52] tracking-[-0.006em] antialiased text-[#52525b] max-w-[46ch]">
                    {SITE_PROFILE.bio}
                  </p>
                </div>
              </div>

              <div className="relative pt-3 border-t border-black/[0.065] flex flex-wrap items-center justify-between gap-2.5 min-w-0">
                <motion.button
                  type="button"
                  onClick={handleCopyEmail}
                  whileHover={{ y: -0.5 }}
                  whileTap={{ scale: 0.975 }}
                  transition={SAFARI_TILE_SPRING}
                  title="Copy email (C)"
                  aria-label={copiedEmail ? 'Email copied to clipboard' : `Copy email address ${SITE_PROFILE.email}`}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-sans text-[13px] font-medium tracking-[-0.01em] antialiased transition-colors duration-150 cursor-pointer min-w-0 max-w-full ${focusBtnClass} ${
                    copiedEmail
                      ? 'border-emerald-600/30 bg-emerald-500/[0.1] text-[#047857] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]'
                      : 'border-black/[0.09] bg-black/[0.035] text-[#1d1d1f] shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1px_2px_rgba(0,0,0,0.03)] hover:bg-black/[0.06] hover:border-black/[0.15]'
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copiedEmail ? (
                      <motion.span
                        key="copied"
                        initial={{ opacity: 0, y: 3, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -3, scale: 0.96 }}
                        transition={{ duration: 0.14 }}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                        <span>Copied</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="email"
                        initial={{ opacity: 0, y: 3, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -3, scale: 0.96 }}
                        transition={{ duration: 0.14 }}
                        className="inline-flex items-center gap-1.5 min-w-0"
                      >
                        <Copy className="h-3.5 w-3.5 shrink-0 text-[#5c5c63]" strokeWidth={1.9} aria-hidden="true" />
                        <span className="truncate">{SITE_PROFILE.email}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
                <span className="sr-only" aria-live="polite">
                  {copiedEmail ? 'Email address copied to clipboard' : ''}
                </span>
                <span className="font-sans text-[12px] font-medium tracking-[-0.01em] antialiased text-[#5c5c63] shrink-0">
                  {SITE_PROFILE.locationFooter}
                </span>
              </div>
            </motion.div>

            {/* Row 1 Right: Primary Featured Social Tile — GitHub (5 cols) */}
            {primaryProfile && (
              <motion.a
                href={primaryProfile.url}
                target="_blank"
                rel="noopener noreferrer"
                onPointerMove={handleCardPointerMove}
                {...cardEnter(1)}
                whileHover={{ y: -2, transition: SAFARI_TILE_SPRING }}
                whileTap={{ scale: 0.985, transition: SAFARI_TILE_SPRING }}
                className={`sm:col-span-5 p-5 flex flex-col justify-between gap-4 min-w-0 cursor-pointer ${surfaceTileClass}`}
              >
                <div aria-hidden="true" className={cursorSpotlightClass} />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                    SAFARI_BRAND_GLOW[primaryProfile.id] ?? ''
                  }`}
                />
                <div className="relative flex items-start justify-between gap-3">
                  <div
                    aria-hidden="true"
                    className="w-[44px] h-[44px] shrink-0 transition-transform duration-200 ease-out group-hover:scale-[1.04]"
                  >
                    <SocialBrandIcon id={primaryProfile.id} className="w-full h-full" />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <kbd className={`hidden sm:inline-flex h-[19px] min-w-[19px] px-1 ${keycapClass}`}>
                      1
                    </kbd>
                    <ArrowUpRight
                      className="h-[15px] w-[15px] text-[#636369] transition-[transform,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d1d1f]"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <div className="relative min-w-0">
                  <div className="font-sans text-[15px] font-semibold tracking-[-0.015em] leading-tight text-[#1d1d1f] antialiased truncate">
                    {primaryProfile.name}
                  </div>
                  <div className="font-sans text-[12.5px] font-normal tracking-[-0.01em] antialiased text-[#5c5c63] truncate mt-0.5">
                    {primaryProfile.subtitle}
                  </div>
                  <p className="font-sans text-[13px] leading-[1.45] tracking-[-0.005em] antialiased text-[#424245] mt-2.5">
                    {primaryProfile.description}
                  </p>
                </div>
              </motion.a>
            )}

            {/* Row 2: 3 Remaining Social Profile Tiles (4 cols each on desktop) */}
            {secondaryProfiles.map((site, idx) => (
              <motion.a
                key={site.id}
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                onPointerMove={handleCardPointerMove}
                {...cardEnter(idx + 2)}
                whileHover={{ y: -2, transition: SAFARI_TILE_SPRING }}
                whileTap={{ scale: 0.985, transition: SAFARI_TILE_SPRING }}
                className={`sm:col-span-4 p-5 flex flex-col justify-between gap-4 min-w-0 cursor-pointer ${surfaceTileClass}`}
              >
                <div aria-hidden="true" className={cursorSpotlightClass} />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                    SAFARI_BRAND_GLOW[site.id] ?? ''
                  }`}
                />
                <div className="relative flex items-start justify-between gap-2">
                  <div
                    aria-hidden="true"
                    className="w-[40px] h-[40px] shrink-0 transition-transform duration-200 ease-out group-hover:scale-[1.05]"
                  >
                    <SocialBrandIcon id={site.id} className="w-full h-full" />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <kbd className={`hidden sm:inline-flex h-[19px] min-w-[19px] px-1 ${keycapClass}`}>
                      {idx + 2}
                    </kbd>
                    <ArrowUpRight
                      className="h-[15px] w-[15px] text-[#636369] transition-[transform,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d1d1f]"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <div className="relative min-w-0">
                  <div className="font-sans text-[15px] font-semibold tracking-[-0.015em] leading-tight text-[#1d1d1f] antialiased truncate">
                    {site.name}
                  </div>
                  <div className="font-sans text-[12.5px] font-normal tracking-[-0.01em] antialiased text-[#5c5c63] truncate mt-0.5">
                    {site.subtitle}
                  </div>
                  <p className="font-sans text-[13px] leading-[1.45] tracking-[-0.005em] antialiased text-[#424245] mt-2.5">
                    {site.description}
                  </p>
                </div>
              </motion.a>
            ))}

            {/* Row 3: Pinned Reading List Tile (Safari-style deep link to Notes essay) */}
            {readingListMatch && (
              <motion.a
                href={readingListHref}
                onPointerMove={handleCardPointerMove}
                {...cardEnter(5)}
                whileHover={{ y: -2, transition: SAFARI_TILE_SPRING }}
                whileTap={{ scale: 0.988, transition: SAFARI_TILE_SPRING }}
                className={`sm:col-span-12 px-5 py-4 flex items-center gap-4 min-w-0 cursor-pointer ${surfaceTileClass}`}
              >
                <div aria-hidden="true" className={cursorSpotlightClass} />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_6%_50%,rgba(217,119,6,0.13),transparent_48%)]"
                />
                <div
                  aria-hidden="true"
                  className="relative w-[42px] h-[42px] rounded-[11px] shrink-0 flex items-center justify-center border border-amber-500/25 bg-gradient-to-b from-amber-50 to-amber-100/90 text-[#92400e] shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_2px_6px_rgba(217,119,6,0.12)] transition-transform duration-200 ease-out group-hover:scale-[1.04]"
                >
                  <BookOpen className="h-[19px] w-[19px]" strokeWidth={1.85} />
                </div>
                <div className="relative min-w-0 flex-1">
                  <div className="font-sans text-[11.5px] font-medium tracking-[-0.005em] antialiased text-[#5c5c63] truncate">
                    Reading List · {readingListMatch.note.date}
                  </div>
                  <div className="font-sans text-[14.5px] font-semibold tracking-[-0.015em] leading-snug text-[#1d1d1f] antialiased truncate mt-0.5">
                    {readingListMatch.note.title}
                  </div>
                  <div className="font-sans text-[12.5px] leading-[1.4] tracking-[-0.005em] antialiased text-[#424245] truncate mt-0.5">
                    {readingListMatch.note.subtitle}
                  </div>
                </div>
                <ArrowUpRight
                  className="relative h-[15px] w-[15px] shrink-0 text-[#636369] transition-[transform,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d1d1f]"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
              </motion.a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                       Terminal (Reference-Grade Craft)                     */
/* -------------------------------------------------------------------------- */

const ALL_APPS = ['finder', 'safari', 'projects', 'terminal', 'notes', 'music', 'reminders', 'mail', 'trash', 'settings', 'about']
const TERMINAL_COMMANDS = [
  'help',
  'whoami',
  'neofetch',
  'socials',
  'monster',
  'aura',
  'touchgrass',
  'sudo hire athrvv',
  'sudo rm -rf /',
  'ls',
  'cat About.txt',
  'skills',
  'open ',
  'theme',
  'wallpaper',
  'date',
  'clear',
  'matrix',
  'secret',
  'athrvv',
  'sleep',
  'vibe',
  'ship',
  'meow',
  'echo ',
]

function longestCommonPrefix(list) {
  if (!list.length) return ''
  let prefix = list[0]
  for (let i = 1; i < list.length; i += 1) {
    while (!list[i].toLowerCase().startsWith(prefix.toLowerCase())) {
      prefix = prefix.slice(0, -1)
      if (!prefix) return ''
    }
  }
  return prefix
}

function formatLastLogin() {
  const now = new Date()
  const day = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit' }).replace(',', '')
  const time = now.toLocaleTimeString('en-US', { hour12: false })
  return `Last login: ${day} ${time} on ttys001`
}

export function TerminalApp({
  appearance,
  wallpaperMode,
  onToggleAppearance,
  onToggleWallpaper,
  onOpenApp,
}) {
  const [loginLine] = useState(formatLastLogin)
  const [copiedClone, setCopiedClone] = useState(false)
  const cloneTimerRef = useRef(null)
  const hireTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (cloneTimerRef.current) clearTimeout(cloneTimerRef.current)
      if (hireTimerRef.current) clearTimeout(hireTimerRef.current)
    }
  }, [])
  const [history, setHistory] = useState([
    { type: 'cmd-static', text: `ls ${TERMINAL_CONFIG.skillsPath}` },
    { type: 'skills-list' },
    { type: 'comment', text: '# click any cyan skill above to inspect, or type "help" / "monster" / "aura".' },
  ])
  const [input, setInput] = useState('')
  const [cmdHistory, setCmdHistory] = useState([])
  const [historyIdx, setHistoryIdx] = useState(-1)
  const draftRef = useRef('')
  const bottomRef = useRef(null)
  const hasMountedRef = useRef(false)

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history])

  const inspectSkill = (skill) => {
    setHistory((prev) => [
      ...prev,
      { type: 'cmd', text: `cat ${TERMINAL_CONFIG.skillsPath}/${skill.name}` },
      { type: 'skill-detail', skill },
    ])
  }

  const runCommand = (raw) => {
    const trimmed = raw.trim()
    if (!trimmed) return

    const [cmd, ...args] = trimmed.split(/\s+/)
    const argStr = args.join(' ')
    const lowerCmd = cmd.toLowerCase()
    let entry = null

    const lowerFull = trimmed.toLowerCase()
    if (lowerCmd === 'clear') {
      setHistory([])
      return
    } else if (lowerCmd === 'help') {
      entry = {
        type: 'output',
        text: [
          'Available commands:',
          `  whoami           About ${SITE_PROFILE.fullName}`,
          '  neofetch         System info',
          '  athrvv           ASCII wordmark',
          '  sleep            Sleep monitor',
          '  vibe             Now spinning cassette',
          '  ship             Deploy status',
          '  meow             Build server cat',
          '  socials          Clickable links (GitHub, LinkedIn, X, IG)',
          '  monster          Crack open a cold White Monster',
          '  aura             Check your terminal aura',
          '  touchgrass       Check outside status',
          '  sudo hire athrvv Good choice',
          '  ls               List apps & desktop files',
          '  cat About.txt    Print About.txt',
          '  skills           Show clickable skills directory',
          '  open <app>       Open any app (safari, notes, music, reminders, mail...)',
          '  theme            Toggle Light / Dark chrome',
          '  wallpaper        Toggle Day / Night wallpaper',
          '  date             Print current time',
          '  clear            Clear terminal',
          '',
          '  (psst... try "matrix", "secret", or "sudo rm -rf /")',
        ].join('\n'),
      }
    } else if (lowerCmd === 'matrix') {
      entry = { type: 'matrix' }
    } else if (lowerCmd === 'secret') {
      entry = {
        type: 'output',
        text: TERMINAL_CONFIG.easterEggs.secretHints.join('\n'),
      }
    } else if (lowerCmd === 'neofetch') {
      entry = { type: 'neofetch' }
    } else if (
      lowerCmd === 'athrvv' ||
      lowerCmd === 'sleep' ||
      lowerCmd === 'vibe' ||
      lowerCmd === 'ship' ||
      lowerCmd === 'meow'
    ) {
      entry = { type: 'ascii', text: TERMINAL_CONFIG.asciiArt?.[lowerCmd] ?? '' }
    } else if (lowerCmd === 'socials') {
      entry = { type: 'socials' }
    } else if (lowerCmd === 'monster') {
      entry = { type: 'output', text: TERMINAL_CONFIG.easterEggs.monsterText }
    } else if (lowerCmd === 'touchgrass') {
      entry = { type: 'output', text: TERMINAL_CONFIG.easterEggs.touchgrassText }
    } else if (lowerCmd === 'aura') {
      entry = { type: 'output', text: TERMINAL_CONFIG.easterEggs.auraText }
    } else if (lowerFull === 'sudo hire athrvv') {
      entry = { type: 'output', text: TERMINAL_CONFIG.easterEggs.hireText }
      if (hireTimerRef.current) clearTimeout(hireTimerRef.current)
      hireTimerRef.current = setTimeout(() => onOpenApp('mail'), 350)
    } else if (
      lowerFull.includes('sudo rm -rf /') ||
      lowerFull === 'rm -rf /' ||
      lowerFull === 'sudo rm -rf /*'
    ) {
      entry = {
        type: 'output',
        text: TERMINAL_CONFIG.easterEggs.rmRfText,
      }
    } else if (lowerCmd === 'whoami') {
      entry = { type: 'output', text: `${SITE_PROFILE.fullName} — ${SITE_PROFILE.bio}` }
    } else if (lowerCmd === 'ls') {
      entry = { type: 'skills-list' }
    } else if (lowerCmd === 'cat' && argStr.toLowerCase() === 'about.txt') {
      entry = { type: 'output', text: TERMINAL_ABOUT_TXT }
    } else if (lowerCmd === 'skills') {
      entry = { type: 'skills-list' }
    } else if (lowerCmd === 'date') {
      entry = {
        type: 'output',
        text: `${new Date().toLocaleString('en-IN', { timeZone: SITE_PROFILE.timezone })} ${SITE_PROFILE.timezoneLabel}`,
      }
    } else if (lowerCmd === 'theme') {
      onToggleAppearance()
      entry = {
        type: 'output',
        text: `Appearance switched to ${appearance === 'dark' ? 'Light' : 'Dark'}.`,
      }
    } else if (lowerCmd === 'wallpaper') {
      const nextTone = getWallpaperTone(getWallpaperById(wallpaperMode)) === 'night' ? 'Day' : 'Night'
      onToggleWallpaper()
      entry = {
        type: 'output',
        text: `Wallpaper switched to ${nextTone}.`,
      }
    } else if (lowerCmd === 'open') {
      const target = argStr.toLowerCase()
      if (ALL_APPS.includes(target)) {
        onOpenApp(target)
        entry = { type: 'output', text: `Opening ${target}...` }
      } else {
        entry = { type: 'output', text: `open: "${argStr || '?'}" not found.` }
      }
    } else if (lowerCmd === 'echo') {
      entry = { type: 'output', text: argStr }
    } else {
      entry = { type: 'output', text: `zsh: command not found: ${cmd}` }
    }

    setHistory((prev) => [...prev, { type: 'cmd', text: trimmed }, entry].slice(-150))
  }

  const handleCopyClone = () => {
    navigator.clipboard?.writeText(SITE_PROFILE.cloneCommand).catch(() => {})
    setCopiedClone(true)
    if (cloneTimerRef.current) clearTimeout(cloneTimerRef.current)
    cloneTimerRef.current = setTimeout(() => setCopiedClone(false), 1800)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (trimmed) {
      setCmdHistory((prev) => (prev[0] === trimmed ? prev : [trimmed, ...prev]))
    }
    setHistoryIdx(-1)
    draftRef.current = ''
    runCommand(input)
    setInput('')
  }

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      if (cmdHistory.length === 0) return
      e.preventDefault()
      if (historyIdx === -1) draftRef.current = input
      const nextIdx = Math.min(historyIdx + 1, cmdHistory.length - 1)
      setHistoryIdx(nextIdx)
      setInput(cmdHistory[nextIdx])
      return
    }
    if (e.key === 'ArrowDown') {
      if (historyIdx === -1) return
      e.preventDefault()
      const nextIdx = historyIdx - 1
      setHistoryIdx(nextIdx)
      setInput(nextIdx === -1 ? draftRef.current : cmdHistory[nextIdx])
      return
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      const raw = input
      const lower = raw.toLowerCase()
      const skillNames = TERMINAL_SKILLS.map((s) => s.name)

      let prefix = ''
      let candidates = []
      if (lower.startsWith('open ')) {
        prefix = 'open '
        const partial = lower.slice(5)
        candidates = ALL_APPS.filter((a) => a.startsWith(partial))
      } else if (lower.startsWith('cat ')) {
        prefix = 'cat '
        const partial = lower.slice(4)
        candidates = ['About.txt', ...skillNames].filter((c) => c.toLowerCase().startsWith(partial))
      } else {
        const pool = [...TERMINAL_COMMANDS, ...skillNames]
        candidates = pool.filter((c) => c.toLowerCase().startsWith(lower))
      }

      if (candidates.length === 1) {
        setInput(`${prefix}${candidates[0]}`)
      } else if (candidates.length > 1) {
        const lcp = longestCommonPrefix(candidates)
        const nextVal = `${prefix}${lcp}`
        if (nextVal.length > raw.length) {
          setInput(nextVal)
        } else {
          setHistory((prev) => [
            ...prev,
            { type: 'comment', text: candidates.map((c) => c.trim()).join('   ') },
          ])
        }
      }
    }
  }

  return (
    <div className="h-full flex flex-col font-mono-os text-[13px] leading-[1.6] text-[#f2f2f7]">
      <div className="flex-1 overflow-auto px-[16px] pt-[12px] pb-[20px] space-y-1.5 os-scroll">
        <div className="text-[#e5e5ea]">{loginLine}</div>
        {TERMINAL_INTRO_COMMENTS.map((line, i) => (
          <div key={`intro-${i}`} className="text-white/[0.46]">
            {line}
          </div>
        ))}

        <div className="pt-2" />

        {history.map((entry, idx) => {
          if (entry.type === 'cmd-static' || entry.type === 'cmd') {
            return (
              <div key={idx} className={entry.type === 'cmd' ? 'pt-1' : ''}>
                <span className="text-[#34d399]">{TERMINAL_CONFIG.user}@{TERMINAL_CONFIG.host}</span>
                <span className="text-[#f2f2f7]"> ~ % {entry.text}</span>
              </div>
            )
          }
          if (entry.type === 'comment') {
            return (
              <div key={idx} className="text-white/[0.46]">
                {entry.text}
              </div>
            )
          }
          if (entry.type === 'skills-list') {
            return (
              <div
                key={idx}
                className="grid gap-x-6 gap-y-1.5 py-1.5"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(168px, 1fr))' }}
              >
                {TERMINAL_SKILLS.map((skill) => (
                  <button
                    key={skill.id ?? skill.name}
                    type="button"
                    onClick={() => inspectSkill(skill)}
                    className="text-left text-[#7dd3fc] hover:bg-white/[0.08] rounded px-1 -mx-1 py-0.5 transition-colors cursor-pointer truncate"
                  >
                    {skill.name}
                  </button>
                ))}
              </div>
            )
          }
          if (entry.type === 'neofetch') {
            const res = `${window.innerWidth}×${window.innerHeight}`
            return (
              <div key={idx} className="py-1.5 text-[12px] leading-[1.45] space-y-0.5">
                <div>
                  <span className="text-[#30d158] font-semibold">{TERMINAL_CONFIG.user}</span>
                  <span className="text-[#8e8e93]">@</span>
                  <span className="text-[#30d158] font-semibold">{TERMINAL_CONFIG.host}</span>
                </div>
                <div className="text-[#636366]">---------------</div>
                <div>
                  <span className="text-[#ffd60a]">OS:</span> {TERMINAL_CONFIG.osLabel}
                </div>
                <div>
                  <span className="text-[#ffd60a]">Host:</span> {TERMINAL_CONFIG.hostLabel}
                </div>
                <div>
                  <span className="text-[#ffd60a]">Shell:</span> {TERMINAL_CONFIG.shellLabel}
                </div>
                <div>
                  <span className="text-[#ffd60a]">Theme:</span> {appearance === 'dark' ? 'Dark' : 'Light'} ({getWallpaperById(wallpaperMode)?.label ?? wallpaperMode})
                </div>
                <div>
                  <span className="text-[#ffd60a]">Resolution:</span> {res}
                </div>
              </div>
            )
          }
          if (entry.type === 'ascii') {
            return (
              <pre
                key={idx}
                className="py-1 font-mono-os text-[11px] sm:text-[12.5px] leading-[1.2] text-[#f2f2f7]/92 whitespace-pre overflow-x-auto"
              >
                {entry.text}
              </pre>
            )
          }
          if (entry.type === 'socials') {
            return (
              <div key={idx} className="py-1 space-y-1">
                {SITE_PROFILE.socials.map((s) => (
                  <div key={s.label} className="flex items-center gap-3">
                    <span className="w-[82px] text-[#8e8e93] shrink-0">{s.label}</span>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#64d2ff] hover:underline underline-offset-2 inline-flex items-center gap-1"
                    >
                      <span>{s.url}</span>
                      <ExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                  </div>
                ))}
              </div>
            )
          }
          if (entry.type === 'matrix') {
            return (
              <pre
                key={idx}
                className="py-1 font-mono-os text-[11.5px] leading-[1.3] text-[#30d158] select-none overflow-hidden"
              >
                {TERMINAL_CONFIG.easterEggs.matrixText}
              </pre>
            )
          }
          if (entry.type === 'skill-detail') {
            return (
              <div key={idx} className="space-y-0.5 py-0.5">
                <div className="text-[#ffd60a] font-semibold">{entry.skill.name}</div>
                <div className="text-[#f2f2f7]/92">{entry.skill.desc}</div>
                <div className="text-[#8e8e93] text-[11.5px]">{entry.skill.stack}</div>
                <a
                  href={entry.skill.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#ffd60a] hover:underline underline-offset-2"
                >
                  <span>View on GitHub</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )
          }
          return (
            <div key={idx} className="whitespace-pre-wrap text-[#f2f2f7]/90">
              {entry.text}
            </div>
          )
        })}

        <form onSubmit={handleSubmit} className="flex items-center gap-1.5 pt-1">
          <span className="text-[#34d399] shrink-0">{TERMINAL_CONFIG.user}@{TERMINAL_CONFIG.host}</span>
          <span className="text-[#f2f2f7] shrink-0">~ %</span>
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              if (historyIdx !== -1) setHistoryIdx(-1)
            }}
            onKeyDown={handleInputKeyDown}
            autoFocus
            spellCheck={false}
            aria-label="Terminal input"
            className="flex-1 bg-transparent text-[#f2f2f7] caret-[#f2f2f7] focus:outline-none"
          />
        </form>
        <div ref={bottomRef} />
      </div>

      <div className="px-[16px] py-[9px] border-t border-white/[0.08] bg-[rgba(22,22,26,0.90)] flex flex-wrap items-center justify-between gap-2 text-[12px] text-white/65 font-sans shrink-0">
        <span>{TERMINAL_CONFIG.footerCaption}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyClone}
            className="px-2.5 py-1 rounded-[6px] bg-white/[0.09] hover:bg-white/[0.15] border border-white/[0.08] text-[#f2f2f7] text-[11.5px] font-medium transition-colors cursor-pointer"
          >
            {copiedClone ? '✓ Copied clone command' : 'Copy the clone command'}
          </button>
          <a
            href={SITE_PROFILE.githubRepo}
            target="_blank"
            rel="noreferrer"
            className="px-2.5 py-1 rounded-[6px] bg-white/[0.09] hover:bg-white/[0.15] border border-white/[0.08] text-[#f2f2f7] text-[11.5px] font-medium inline-flex items-center gap-1 transition-colors"
          >
            <span>Open the repo</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*          Notes (Reference-Parity 3-Col + Editorial Block Renderer)         */
/* -------------------------------------------------------------------------- */

function renderInlineContent(text, onOpenApp) {
  const parts = text.split(/(`[^`]+`)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[12.5px] bg-black/[0.05] text-[#1d1d1f] px-1.5 py-0.5 rounded-[4px]"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    if (!onOpenApp || !part.includes('poke the terminal')) return part
    const segs = part.split(/(poke the terminal)/g)
    return segs.map((seg, sIdx) =>
      seg === 'poke the terminal' ? (
        <button
          key={`${idx}-${sIdx}`}
          type="button"
          onClick={() => onOpenApp('terminal')}
          className="text-[#007AFF] hover:underline underline-offset-[3px] decoration-[#007AFF]/60 font-medium cursor-pointer inline p-0 bg-transparent border-0 focus-visible:outline-2 focus-visible:outline-[#007AFF] rounded-xs"
        >
          poke the terminal
        </button>
      ) : (
        seg
      )
    )
  })
}

function NoteEssayBody({ body, largeType, onOpenApp }) {
  const lines = (body ?? '').split('\n')
  const blocks = []
  let i = 0

  while (i < lines.length) {
    const raw = lines[i]
    const trimmed = raw.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    if (trimmed.startsWith('## ')) {
      const content = trimmed.slice(3).trim()
      const numbered = content.match(/^(\d{2})\s*—\s*(.+)$/)
      if (numbered) {
        blocks.push({ type: 'section-numbered', num: numbered[1], title: numbered[2] })
      } else {
        blocks.push({ type: 'h2', title: content })
      }
      i += 1
      continue
    }

    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', title: trimmed.slice(4).trim() })
      i += 1
      continue
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      const items = []
      while (i < lines.length) {
        const cur = lines[i].trim()
        if (cur.startsWith('- ') || cur.startsWith('• ')) {
          items.push(cur.slice(2).trim())
          i += 1
        } else {
          break
        }
      }
      blocks.push({ type: 'ul', items })
      continue
    }

    const paraLines = []
    while (i < lines.length) {
      const cur = lines[i].trim()
      if (
        !cur ||
        cur.startsWith('## ') ||
        cur.startsWith('### ') ||
        cur.startsWith('- ') ||
        cur.startsWith('• ')
      ) {
        break
      }
      paraLines.push(cur)
      i += 1
    }
    blocks.push({ type: 'p', text: paraLines.join(' ') })
  }

  const bodySize = largeType ? 'text-[16px] sm:text-[16.5px]' : 'text-[14.5px] sm:text-[15px]'

  return (
    <div className="space-y-4">
      {blocks.map((block, idx) => {
        if (block.type === 'section-numbered') {
          return (
            <div key={idx} className="pt-4 first:pt-0">
              <div className="text-[11px] font-mono tracking-[0.08em] text-[#86868b] uppercase mb-1">
                {block.num}
              </div>
              <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#1d1d1f] leading-[1.3]">
                {renderInlineContent(block.title, onOpenApp)}
              </h3>
            </div>
          )
        }
        if (block.type === 'h2') {
          return (
            <h3
              key={idx}
              className="text-[16px] font-semibold tracking-[-0.015em] text-[#1d1d1f] pt-3 leading-[1.3]"
            >
              {renderInlineContent(block.title, onOpenApp)}
            </h3>
          )
        }
        if (block.type === 'h3') {
          return (
            <h4
              key={idx}
              className="text-[15px] font-semibold text-[#1d1d1f] pt-2 leading-[1.35]"
            >
              {renderInlineContent(block.title, onOpenApp)}
            </h4>
          )
        }
        if (block.type === 'ul') {
          return (
            <ul
              key={idx}
              className={`space-y-1.5 pl-4 list-disc text-[#2c2c2e] leading-[1.68] ${bodySize}`}
            >
              {block.items.map((item, liIdx) => (
                <li key={liIdx}>{renderInlineContent(item, onOpenApp)}</li>
              ))}
            </ul>
          )
        }
        return (
          <p key={idx} className={`text-[#2c2c2e] leading-[1.68] ${bodySize}`}>
            {renderInlineContent(block.text, onOpenApp)}
          </p>
        )
      })}
    </div>
  )
}

function readStoredJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeStoredJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function NotesApp({ initialNoteId, requestedNote, onActiveNoteChange, onOpenApp, onShowToast }) {
  const chrome = useWindowChrome()
  const folders = NOTES_FOLDERS
  const [folderId, setFolderId] = useState(() => {
    const match = requestedNote?.slug ? findNoteBySlug(requestedNote.slug) : null
    return match?.folderId ?? NOTES_FOLDERS[0]?.id ?? ''
  })
  const [noteId, setNoteId] = useState(() => {
    const match = requestedNote?.slug ? findNoteBySlug(requestedNote.slug) : null
    return match?.noteId ?? initialNoteId ?? NOTES_FOLDERS[0]?.notes[0]?.id ?? ''
  })
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [largeType, setLargeType] = useState(false)
  const [copiedNote, setCopiedNote] = useState(false)
  const [mobileView, setMobileView] = useState('reader')
  const searchInputRef = useRef(null)
  const noteCopyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (noteCopyTimerRef.current) clearTimeout(noteCopyTimerRef.current)
    }
  }, [])

  const deferredQuery = useDeferredValue(query)
  const activeFolder = folders.find((f) => f.id === folderId) ?? folders[0] ?? { id: 'empty', label: 'Notes', notes: [] }
  const visibleNotes = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    if (!q) return activeFolder.notes
    return activeFolder.notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
    )
  }, [activeFolder.notes, deferredQuery])

  const activeNote = useMemo(() => {
    if (deferredQuery.trim()) {
      return visibleNotes.find((n) => n.id === noteId) ?? visibleNotes[0] ?? null
    }
    return activeFolder.notes.find((n) => n.id === noteId) ?? activeFolder.notes[0] ?? null
  }, [activeFolder.notes, deferredQuery, noteId, visibleNotes])

  useEffect(() => {
    if (!activeNote) return
    onActiveNoteChange?.(slugify(activeNote.title))
  }, [activeNote, onActiveNoteChange])

  const handleShare = () => {
    if (!activeNote) return
    const slug = slugify(activeNote.title)
    const desiredHash = slug ? `#notes/${slug}` : '#notes'
    try {
      if (window.location.hash !== desiredHash) {
        window.history.replaceState(null, '', desiredHash)
      }
    } catch {
      // Ignore restricted history environments
    }
    navigator.clipboard?.writeText(window.location.href).catch(() => {})
    setCopiedNote(true)
    onShowToast?.('Link copied')
    if (noteCopyTimerRef.current) clearTimeout(noteCopyTimerRef.current)
    noteCopyTimerRef.current = setTimeout(() => setCopiedNote(false), 1600)
  }

  return (
    <div
      className="notes-shell"
      data-mobile-view={mobileView}
      style={{ color: 'var(--win-fg)' }}
    >
      {/* Col 1: Full-height true macOS frosted vibrancy sidebar (180px) */}
      <aside className="notes-folders os-notes-sidebar w-[180px] shrink-0 border-r border-black/[0.08] flex flex-col overflow-hidden select-none">
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          className={`h-[46px] px-[18px] flex items-center shrink-0 ${
            chrome?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          {chrome?.trafficLights}
        </div>
        <div className="px-2 pb-3 flex-1 overflow-auto os-scroll space-y-0.5">
          <div className="px-2.5 pb-1 text-[11px] font-semibold text-black/40">
            iCloud
          </div>
          {folders.map((folder) => {
            const active = folder.id === activeFolder.id
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => {
                  setFolderId(folder.id)
                  setNoteId(folder.notes[0]?.id ?? '')
                  setQuery('')
                }}
                className={`w-full px-2.5 py-[6px] rounded-[7px] flex items-center justify-between text-[13px] font-medium text-[#1d1d1f] transition-colors cursor-pointer ${
                  active ? 'bg-black/[0.075]' : 'hover:bg-black/[0.04]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Folder
                    className="h-[15px] w-[15px] shrink-0 text-[#d49b27] fill-[#d49b27]/22"
                    strokeWidth={1.8}
                  />
                  <span className="truncate">{folder.label}</span>
                </span>
                <span className="text-[12px] text-black/45 tabular-nums">{folder.notes.length}</span>
              </button>
            )
          })}
        </div>
      </aside>

      {/* Col 2: Pure white Notes List (full width on mobile, 245px on desktop) */}
      <aside className="notes-list-col w-full md:w-[245px] shrink-0 bg-white border-r border-black/[0.07] flex flex-col overflow-hidden text-[#1d1d1f]">
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          className={`os-win-topbar h-[46px] px-4 bg-white border-b border-black/[0.06] flex items-center justify-between shrink-0 select-none ${
            chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <span className="text-[15px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">{activeFolder.label}</span>
          <button
            type="button"
            onClick={() => {
              const next = !searchOpen
              setSearchOpen(next)
              if (next) {
                setTimeout(() => searchInputRef.current?.focus(), 60)
              } else {
                setQuery('')
              }
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Search notes"
            className="p-1.5 rounded-md flex items-center justify-center text-black/55 hover:text-black/90 hover:bg-black/[0.05] transition-colors cursor-pointer"
          >
            <Search className="h-[14px] w-[14px]" />
          </button>
        </div>

        {/* Mobile folder switcher (hidden on desktop) */}
        <div className="md:hidden px-4 pt-3 flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
          {folders.map((folder) => {
            const active = folder.id === activeFolder.id
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => {
                  setFolderId(folder.id)
                  setNoteId(folder.notes[0]?.id ?? '')
                  setQuery('')
                }}
                className={`px-3 py-1 rounded-full text-[12px] font-medium shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#fbe082]/90 text-[#1d1d1f]'
                    : 'bg-black/[0.05] text-[#6e6e73]'
                }`}
              >
                {folder.label}
              </button>
            )
          })}
        </div>

        {/* Instrument Serif italic tagline */}
        <div className="px-4 pt-3.5 pb-2 shrink-0">
          <p className="font-editorial italic text-[14.5px] leading-[1.35] text-[#6e6e73]">
            {NOTES_LEDE}
          </p>
          <div
            className={`overflow-hidden transition-all duration-200 ease-out ${
              searchOpen ? 'max-h-12 opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0 pointer-events-none'
            }`}
          >
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter notes…"
              tabIndex={searchOpen ? 0 : -1}
              className="w-full h-7 px-2.5 rounded-lg text-[12px] bg-black/[0.06] focus:outline-none"
            />
          </div>
        </div>

        <div className="px-2 pb-3 overflow-auto os-scroll flex-1">
          {visibleNotes.length === 0 && (
            <div className="px-3 py-6 text-center text-[12px] text-[#6e6e73]">
              No matching notes
            </div>
          )}
          {visibleNotes.some((n) => n.pinned) && (
            <div className="px-2.5 pt-1 pb-1 text-[11.5px] font-bold text-[#1d1d1f]">
              Pinned
            </div>
          )}
          <div className="space-y-0.5">
            {visibleNotes
              .filter((n) => n.pinned)
              .map((n) => {
                const active = n.id === activeNote.id
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setNoteId(n.id)
                      setMobileView('reader')
                    }}
                    className={`w-full text-left px-3 py-2.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#fbe082]/90 rounded-[8px]'
                        : 'border-b border-black/[0.06] hover:bg-black/[0.03] rounded-[8px]'
                    }`}
                  >
                    <div className="text-[13px] font-semibold text-[#1d1d1f] leading-snug truncate">{n.title}</div>
                    <div className="text-[12px] mt-0.5 leading-snug truncate">
                      <span className="text-black/70">{n.date}</span>{' '}
                      <span className="text-black/55">{n.subtitle}</span>
                    </div>
                  </button>
                )
              })}
          </div>
          {visibleNotes.some((n) => !n.pinned) && (
            <div className="px-2.5 pt-3 pb-1 text-[11.5px] font-bold text-[#1d1d1f]">
              {activeFolder.label}
            </div>
          )}
          <div className="space-y-0.5">
            {visibleNotes
              .filter((n) => !n.pinned)
              .map((n) => {
                const active = n.id === activeNote.id
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setNoteId(n.id)
                      setMobileView('reader')
                    }}
                    className={`w-full text-left px-3 py-2.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#fbe082]/90 rounded-[8px]'
                        : 'border-b border-black/[0.06] hover:bg-black/[0.03] rounded-[8px]'
                    }`}
                  >
                    <div className="text-[13px] font-semibold text-[#1d1d1f] leading-snug truncate">{n.title}</div>
                    <div className="text-[12px] mt-0.5 leading-snug truncate">
                      <span className="text-black/70">{n.date}</span>{' '}
                      <span className="text-black/55">{n.subtitle}</span>
                    </div>
                  </button>
                )
              })}
          </div>
        </div>
      </aside>

      {/* Col 3: Pure white Editorial Reader with centered container */}
      <div className="notes-reader-col bg-white text-[#1d1d1f] flex flex-col min-w-0 overflow-hidden">
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          className={`os-win-topbar h-[46px] px-4 bg-white border-b border-black/[0.06] flex items-center justify-between shrink-0 select-none ${
            chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileView('list')}
            onPointerDown={(e) => e.stopPropagation()}
            className="sm:hidden text-[13px] text-[#d97706] font-medium cursor-pointer"
          >
            ‹ Notes
          </button>
          <div className="hidden sm:block" />

          {/* Top-right macOS Notes toolbar icons (read-only: Aa + Share/Copy only) */}
          <div
            className="flex items-center gap-1"
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLargeType((v) => !v)}
              title="Toggle text style"
              aria-label="Toggle text style"
              className={`p-1.5 rounded-md flex items-center justify-center text-[12.5px] font-semibold tracking-tight transition-colors cursor-pointer ${
                largeType
                  ? 'text-[#d97706] bg-[#d97706]/10'
                  : 'text-black/55 hover:text-black/90 hover:bg-black/[0.05]'
              }`}
            >
              Aa
            </button>
            <button
              type="button"
              onClick={handleShare}
              title={copiedNote ? 'Link copied' : 'Copy link'}
              aria-label="Copy link"
              className="p-1.5 rounded-md flex items-center justify-center text-black/55 hover:text-black/90 hover:bg-black/[0.05] transition-colors cursor-pointer"
            >
              {copiedNote ? <Check className="h-[15px] w-[15px] text-emerald-500" /> : <Share className="h-[15px] w-[15px]" />}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto os-scroll">
          {!activeNote ? (
            <div className="h-full flex items-center justify-center text-[13px] text-[#6e6e73]">
              Select a note to start reading.
            </div>
          ) : (
          <div className="max-w-[660px] mx-auto px-5 sm:px-14 pt-3.5 pb-16 w-full min-w-0">
            {/* Centered muted metadata aligned above the note title */}
            <div className="text-center text-[11.5px] font-medium text-[#8e8e93] mb-5 truncate">
              {activeNote.date} · {activeFolder.label}
            </div>

            {/* Left-aligned editorial heading & italic lead */}
            <h2 className="text-[26px] sm:text-[28px] font-bold tracking-[-0.025em] leading-[1.18] text-[#1d1d1f] text-left break-words">
              {activeNote.title}
            </h2>
            <p className="font-editorial italic text-[18px] leading-[1.4] text-[#6e6e73] mt-1.5 mb-5 text-left break-words">
              {activeNote.subtitle}
            </p>

            {/* Read-only editorial view sourced directly from src/data/notes.json */}
            <div className="min-h-[200px] break-words">
              <NoteEssayBody body={activeNote.body} largeType={largeType} onOpenApp={onOpenApp} />
            </div>

            {activeNote.linkUrl && activeNote.linkLabel && (
              <a
                href={activeNote.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-8 inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] text-[13px] font-medium tracking-[-0.01em] text-white bg-[#1f2328] hover:bg-[#161b22] border border-black/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_2px_rgba(0,0,0,0.08)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_6px_16px_rgba(31,35,40,0.22)] transition-all duration-200 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98] break-words"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[15px] w-[15px] shrink-0 fill-white"
                  aria-hidden="true"
                >
                  <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.84 1.18 3.1 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .3.21.67.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
                </svg>
                <span>{activeNote.linkLabel}</span>
              </a>
            )}
          </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*              Music (9 Real Apple Music Albums & Singles + Embeds)          */
/* -------------------------------------------------------------------------- */

function buildAppleMusicEmbedUrl(rawUrl) {
  const url = new URL(rawUrl)
  url.searchParams.set('theme', 'light')
  url.searchParams.set('l', 'en-US')
  return url.toString()
}

export function MusicApp() {
  const chrome = useWindowChrome()
  const [tab, setTab] = useState('albums')
  const [query, setQuery] = useState('')
  const [selectedAlbumId, setSelectedAlbumId] = useState(() => {
    const saved = readStoredJson('athrvv-music-album-id', null)
    return saved && MUSIC_ALBUMS.some((a) => a.id === saved) ? saved : null
  })
  const [selectedArtistName, setSelectedArtistName] = useState(null)
  const [iframeLoadedId, setIframeLoadedId] = useState(null)
  const embedRef = useRef(null)

  const selectedAlbum = useMemo(
    () => (selectedAlbumId ? MUSIC_ALBUMS.find((a) => a.id === selectedAlbumId) ?? null : null),
    [selectedAlbumId]
  )

  const setSelectedAlbum = (album) => {
    const nextId = album?.id ?? null
    setSelectedAlbumId(nextId)
    writeStoredJson('athrvv-music-album-id', nextId)
  }

  const filteredAlbums = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return MUSIC_ALBUMS
    return MUSIC_ALBUMS.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.artist.toLowerCase().includes(q) ||
        a.genre.toLowerCase().includes(q)
    )
  }, [query])

  const artistGroups = useMemo(() => {
    const map = new Map()
    for (const album of MUSIC_ALBUMS) {
      if (!map.has(album.artist)) map.set(album.artist, [])
      map.get(album.artist).push(album)
    }
    return Array.from(map.entries()).map(([name, albums]) => ({
      name,
      albums,
      coverAlbum: albums[0],
    }))
  }, [])

  const filteredArtistGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return artistGroups
    return artistGroups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.albums.some(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.genre.toLowerCase().includes(q) ||
            (a.note ?? '').toLowerCase().includes(q)
        )
    )
  }, [artistGroups, query])

  const selectedArtist = useMemo(
    () => (selectedArtistName ? artistGroups.find((g) => g.name === selectedArtistName) ?? null : null),
    [artistGroups, selectedArtistName]
  )
  const setSelectedArtist = (artist) => setSelectedArtistName(artist?.name ?? null)

  const openAlbum = (album) => {
    setIframeLoadedId(null)
    setSelectedAlbum(album)
  }

  return (
    <div className="flex h-full w-full min-w-0 overflow-hidden">
      {!chrome?.isPhone && (
        <aside className="os-finder-sidebar os-hairline-r w-[210px] shrink-0 flex flex-col select-none">
          <div
            onPointerDown={chrome?.onDragStart}
            onDoubleClick={chrome?.onDoubleClick}
            className={`h-[52px] px-[20px] flex items-center shrink-0 ${
              chrome?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
            }`}
          >
            {chrome?.trafficLights}
          </div>

          <div className="px-2.5 pb-4 space-y-3 overflow-auto os-scroll flex-1">
            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#86868b]" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSelectedAlbum(null)
                  setSelectedArtist(null)
                }}
                placeholder="Search"
                className="w-full h-[28px] pl-8 pr-2.5 rounded-[7px] bg-black/[0.06] text-[12px] text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none focus:ring-2 focus:ring-[#fa2d48]/35"
              />
            </div>

            <div className="space-y-0.5">
              <div
                className="px-2.5 pb-1 text-[11px] font-semibold"
                style={{ color: 'var(--sbar-muted)' }}
              >
                Library
              </div>
              <button
                type="button"
                onClick={() => {
                  setTab('albums')
                  setSelectedAlbum(null)
                  setSelectedArtist(null)
                }}
                style={
                  tab === 'albums' && !selectedArtist
                    ? { background: 'rgba(250, 45, 72, 0.16)', color: '#1d1d1f' }
                    : { color: 'var(--sbar-fg)' }
                }
                className={`w-full px-2.5 py-[6px] rounded-[7px] flex items-center justify-between text-[12.5px] font-medium cursor-pointer ${
                  tab === 'albums' && !selectedArtist ? '' : 'hover:bg-black/[0.05]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Disc3 className="h-4 w-4 text-[#d9233e]" />
                  <span>Albums</span>
                </span>
                <span className="text-[11px] opacity-60 tabular-nums">{MUSIC_ALBUMS.length}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('artists')
                  setSelectedAlbum(null)
                  setSelectedArtist(null)
                }}
                style={
                  tab === 'artists' && !selectedAlbum
                    ? { background: 'rgba(250, 45, 72, 0.16)', color: '#1d1d1f' }
                    : { color: 'var(--sbar-fg)' }
                }
                className={`w-full px-2.5 py-[6px] rounded-[7px] flex items-center justify-between text-[12.5px] font-medium cursor-pointer ${
                  tab === 'artists' && !selectedAlbum ? '' : 'hover:bg-black/[0.05]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Mic className="h-4 w-4 text-[#fa2d48]" />
                  <span>Artists</span>
                </span>
                <span className="text-[11px] opacity-60 tabular-nums">{artistGroups.length}</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      <div
        className="flex-1 w-full flex flex-col min-w-0"
        style={{ background: 'var(--win-bg)', color: 'var(--win-fg)' }}
      >
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          style={{ background: 'var(--win-bar)' }}
          className={`os-win-topbar os-hairline-b h-[44px] px-5 flex items-center shrink-0 select-none ${
            chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          {selectedAlbum ? (
            <button
              type="button"
              onClick={() => setSelectedAlbum(null)}
              onPointerDown={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 min-w-0 cursor-pointer group"
            >
              <ChevronLeft className="h-4 w-4 text-[#fa2d48] shrink-0" strokeWidth={2.2} />
              <span className="text-[14px] font-semibold tracking-tight truncate group-hover:opacity-75 transition-opacity">
                {selectedAlbum.title}
              </span>
            </button>
          ) : selectedArtist ? (
            <button
              type="button"
              onClick={() => setSelectedArtist(null)}
              onPointerDown={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold tracking-tight cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 text-[#fa2d48]" strokeWidth={2.2} />
              <span>{selectedArtist.name}</span>
            </button>
          ) : (
            <span className="text-[14.5px] font-semibold tracking-tight">
              {tab === 'artists' ? 'Artists' : 'Albums'}
            </span>
          )}
        </div>

        <div className="flex-1 w-full min-w-0 overflow-auto px-4 py-5 sm:p-6 os-scroll">
          {/* Sleek mobile segmented bar: Albums | Artists | Search */}
          {chrome?.isPhone && !selectedAlbum && (
            <div className="mb-5 space-y-2.5">
              <div className="inline-flex w-full p-[3px] rounded-[10px] bg-black/[0.06] dark:bg-white/10">
                {[
                  { id: 'albums', label: 'Albums' },
                  { id: 'artists', label: 'Artists' },
                  { id: 'search', label: 'Search' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setTab(m.id)
                      setSelectedArtist(null)
                      if (m.id !== 'search') setQuery('')
                    }}
                    className={`flex-1 py-1.5 rounded-[7px] text-[12.5px] font-semibold transition-all cursor-pointer ${
                      tab === m.id
                        ? 'bg-white dark:bg-[#3a3a40] text-[#1d1d1f] dark:text-white shadow-[0_1px_3px_rgba(0,0,0,0.14)]'
                        : 'opacity-65'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {tab === 'search' && (
                <div className="relative">
                  <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search albums or artists…"
                    autoFocus
                    className="w-full h-8 pl-8 pr-3 rounded-[9px] bg-black/[0.06] dark:bg-white/10 text-[13px] focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}

          {selectedAlbum ? (
            <div className="space-y-5 sm:space-y-6 w-full min-w-0 max-w-full sm:max-w-[660px]">
              <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-start sm:items-end w-full min-w-0">
                <AlbumCoverArt
                  album={selectedAlbum}
                  className="w-[196px] h-[196px] rounded-[10px] shrink-0 shadow-[0_12px_28px_rgba(0,0,0,0.16),0_0_0_0.5px_rgba(0,0,0,0.06)]"
                />
                <div className="min-w-0 pb-1">
                  <h2 className="text-[28px] font-bold tracking-tight leading-tight">
                    {selectedAlbum.title}
                  </h2>
                  <div className="text-[17px] text-[#fa2d48] font-semibold leading-snug mt-0.5">
                    {selectedAlbum.artist}
                  </div>
                  <div
                    className="text-[12.5px] font-medium mt-0.5 tabular-nums"
                    style={{ color: 'var(--win-sec)' }}
                  >
                    {selectedAlbum.year}
                  </div>
                  {selectedAlbum.note && (
                    <p
                      className="font-editorial text-[20px] leading-snug mt-2"
                      style={{ color: 'var(--win-sec)' }}
                    >
                      {selectedAlbum.note}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => embedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                    className="mt-3.5 px-4 py-1.5 rounded-full bg-[#fa2d48] hover:bg-[#e1243d] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-white" />
                    <span>Play</span>
                  </button>
                </div>
              </div>

              {/* Seamless Apple Music Embedded Player (always light theme on white Music canvas) */}
              <div
                ref={embedRef}
                className={`relative w-full min-w-0 max-w-full sm:max-w-[660px] rounded-[12px] overflow-hidden ${
                  chrome?.isPhone ? 'self-stretch' : ''
                }`}
                style={
                  chrome?.isPhone
                    ? {
                        width: '100%',
                        maxWidth: '100%',
                        height: `${selectedAlbum.embedHeight}px`,
                        background: 'transparent',
                      }
                    : { height: selectedAlbum.embedHeight, background: 'transparent' }
                }
              >
                {iframeLoadedId !== selectedAlbum.id && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[12px] bg-black/[0.05] animate-pulse flex items-center justify-center text-[12px]"
                    style={{ color: 'var(--win-sec)' }}
                  >
                    Loading Apple Music player…
                  </div>
                )}
                <iframe
                  key={selectedAlbum.id}
                  src={buildAppleMusicEmbedUrl(selectedAlbum.embedUrl)}
                  title={selectedAlbum.title}
                  width="100%"
                  height={selectedAlbum.embedHeight}
                  loading="lazy"
                  onLoad={() => setIframeLoadedId(selectedAlbum.id)}
                  allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
                  sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
                  className={
                    chrome?.isPhone
                      ? 'absolute inset-0 z-10 block w-full h-full min-w-0 max-w-full border-0'
                      : 'relative z-10 block w-full h-full min-w-0 max-w-full border-0'
                  }
                  style={{
                    display: 'block',
                    width: '100%',
                    maxWidth: '100%',
                    height: `${selectedAlbum.embedHeight}px`,
                    overflow: 'hidden',
                    borderRadius: '12px',
                    background: 'transparent',
                  }}
                />
              </div>
            </div>
          ) : selectedArtist ? (
            <div>
              <h2 className="text-[26px] font-bold tracking-tight leading-tight">
                {selectedArtist.name}
              </h2>
              <p className="text-[13px] mt-0.5 mb-6" style={{ color: 'var(--win-sec)' }}>
                {selectedArtist.albums.length}{' '}
                {selectedArtist.albums.length === 1 ? 'release' : 'releases'}
              </p>
              <div
                className="grid gap-x-5 gap-y-6"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 168px))' }}
              >
                {selectedArtist.albums.map((album) => (
                  <button
                    key={album.id}
                    type="button"
                    onClick={() => openAlbum(album)}
                    className="group text-left cursor-pointer"
                  >
                    <AlbumCoverArt
                      album={album}
                      className="os-album-shadow aspect-square w-full rounded-[8px]"
                    />
                    <div className="mt-2.5 text-[13px] font-semibold leading-[1.3] line-clamp-2">
                      {album.title}
                    </div>
                    <div className="text-[12px] truncate mt-0.5" style={{ color: 'var(--win-sec)' }}>
                      {album.year} · {album.type}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : tab === 'artists' ? (
            <div>
              <h2 className="text-[26px] font-bold tracking-tight mb-5">Artists</h2>
              {filteredArtistGroups.length === 0 ? (
                <div className="py-12 text-center text-[13px] opacity-55">
                  No artists match your search.
                </div>
              ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {filteredArtistGroups.map((group) => (
                  <button
                    key={group.name}
                    type="button"
                    onClick={() => {
                      if (group.albums.length === 1) {
                        openAlbum(group.albums[0])
                      } else {
                        setSelectedArtist(group)
                      }
                    }}
                    className="group flex flex-col items-center gap-2.5 cursor-pointer"
                  >
                    <AlbumCoverArt
                      album={group.coverAlbum}
                      className="os-album-shadow w-28 h-28 rounded-full"
                    />
                    <div className="text-center">
                      <div className="text-[13px] font-medium leading-tight">{group.name}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: 'var(--win-sec)' }}>
                        {group.albums.length}{' '}
                        {group.albums.length === 1 ? 'release' : 'releases'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              )}
            </div>
          ) : (
            <div>
              <h2 className="text-[26px] font-bold tracking-tight leading-tight">Albums</h2>
              <p className="font-editorial text-[22px] mt-0.5 mb-6 leading-snug" style={{ color: 'var(--win-sec)' }}>
                {MUSIC_LEDE}
              </p>
              {filteredAlbums.length === 0 ? (
                <div className="py-12 text-center text-[13px] opacity-55">
                  No albums match your search.
                </div>
              ) : (
              <div className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(150px,168px))] gap-x-4 sm:gap-x-5 gap-y-5 sm:gap-y-6">
                {filteredAlbums.map((album) => (
                  <button
                    key={album.id}
                    type="button"
                    onClick={() => openAlbum(album)}
                    className="group text-left cursor-pointer min-w-0"
                  >
                    <AlbumCoverArt
                      album={album}
                      className="os-album-shadow aspect-square w-full rounded-[8px]"
                    />
                    <div className="mt-2.5 text-[13px] font-semibold leading-[1.3] line-clamp-2 break-words">
                      {album.title}
                    </div>
                    <div className="text-[12px] truncate mt-0.5" style={{ color: 'var(--win-sec)' }}>
                      {album.artist}
                    </div>
                  </button>
                ))}
              </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*          Reminders (Native Apple Flat List — Zero Boxy Task Cards)         */
/* -------------------------------------------------------------------------- */

export function RemindersApp() {
  const chrome = useWindowChrome()
  // Session-only checkbox state keyed by permanent item id (never persisted to localStorage)
  const [doneById, setDoneById] = useState({})
  const lists = useMemo(
    () =>
      REMINDER_LISTS.map((list) => ({
        ...list,
        items: list.items.map((item) => ({
          ...item,
          done: item.id in doneById ? Boolean(doneById[item.id]) : Boolean(item.done),
        })),
      })),
    [doneById]
  )
  const [viewMode, setViewMode] = useState('all') // 'all' | 'today' | list.id
  const [todayDay] = useState(() => new Date().getDate())

  const totals = useMemo(() => {
    const allCount = lists.reduce((s, l) => s + l.items.filter((i) => !i.done).length, 0)
    const todayCount = lists
      .filter((l) => l.today)
      .reduce((s, l) => s + l.items.filter((i) => !i.done).length, 0)
    return { allCount, todayCount }
  }, [lists])

  const visibleLists = useMemo(() => {
    if (viewMode === 'all') return lists
    if (viewMode === 'today') return lists.filter((l) => l.today)
    const found = lists.find((l) => l.id === viewMode)
    return found ? [found] : lists
  }, [lists, viewMode])

  const pageHeading =
    viewMode === 'all'
      ? 'All'
      : viewMode === 'today'
        ? 'Today'
        : visibleLists[0]?.title ?? 'Reminders'

  const toggleItem = (_listId, itemId) => {
    const current = lists.flatMap((l) => l.items).find((i) => i.id === itemId)
    const nextDone = current ? !current.done : true
    setDoneById((prev) => ({ ...prev, [itemId]: nextDone }))
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* 210px frosted translucent Apple Reminders sidebar */}
      {!chrome?.isPhone && (
        <aside className="os-finder-sidebar os-translucent-sidebar border-r border-black/[0.08] w-[210px] shrink-0 flex flex-col select-none">
          <div
            onPointerDown={chrome?.onDragStart}
            onDoubleClick={chrome?.onDoubleClick}
            className={`h-[52px] px-[20px] flex items-center shrink-0 ${
              chrome?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
            }`}
          >
            {chrome?.trafficLights}
          </div>

          <div className="px-2.5 pb-4 space-y-4 overflow-auto os-scroll flex-1">
            {/* Compact 2-column summary tiles matching reference proportions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  viewMode === 'all'
                    ? 'bg-[#525257] text-white shadow-[0_2px_6px_rgba(0,0,0,0.14)]'
                    : 'bg-white text-[#1d1d1f] border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-white/95'
                }`}
              >
                <span
                  className={`h-[22px] w-[22px] rounded-full flex items-center justify-center ${
                    viewMode === 'all' ? 'bg-white text-[#3a3a3c]' : 'bg-[#525257] text-white'
                  }`}
                >
                  <List className="h-3 w-3" strokeWidth={2.4} />
                </span>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                  <span
                    className={`text-[11px] font-semibold leading-none ${
                      viewMode === 'all' ? 'text-white/92' : 'text-[#6e6e73]'
                    }`}
                  >
                    All
                  </span>
                  <span className="text-[19px] font-bold leading-none tabular-nums">
                    {totals.allCount}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('today')}
                className={`rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  viewMode === 'today'
                    ? 'bg-[#007AFF] text-white shadow-[0_2px_6px_rgba(0,122,255,0.28)]'
                    : 'bg-white text-[#1d1d1f] border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-white/95'
                }`}
              >
                <span
                  className={`h-[22px] w-[22px] rounded-full flex items-center justify-center text-[10.5px] font-bold tabular-nums leading-none ${
                    viewMode === 'today' ? 'bg-white text-[#007AFF]' : 'bg-[#007AFF] text-white'
                  }`}
                >
                  {todayDay}
                </span>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                  <span
                    className={`text-[11px] font-semibold leading-none ${
                      viewMode === 'today' ? 'text-white/92' : 'text-[#6e6e73]'
                    }`}
                  >
                    Today
                  </span>
                  <span className="text-[19px] font-bold leading-none tabular-nums">
                    {totals.todayCount}
                  </span>
                </div>
              </button>
            </div>

            {/* My Lists with 22px colored circular icons */}
            <div className="space-y-0.5">
              <div
                className="px-2 pb-1 text-[10.5px] font-semibold tracking-wide"
                style={{ color: 'var(--sbar-muted)' }}
              >
                My Lists
              </div>
              {lists.map((list) => {
                const active = viewMode === list.id
                const remaining = list.items.filter((i) => !i.done).length
                const ListIcon = list.category === 'Study' ? BookOpen : Dumbbell
                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => setViewMode(list.id)}
                    style={{ color: 'var(--sbar-fg)' }}
                    className={`w-full px-2 py-[5px] rounded-[7px] flex items-center justify-between text-[12.5px] font-medium cursor-pointer transition-colors ${
                      active ? 'bg-black/10 dark:bg-white/14' : 'hover:bg-black/5 dark:hover:bg-white/8'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-[22px] w-[22px] rounded-full text-white flex items-center justify-center shrink-0"
                        style={{ background: list.color }}
                      >
                        <ListIcon className="h-3 w-3" strokeWidth={2.2} />
                      </span>
                      <span className="truncate">{list.title}</span>
                    </span>
                    <span className="text-[11.5px] opacity-55 tabular-nums">{remaining}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </aside>
      )}

      {/* Flat native Apple Reminders canvas */}
      <div
        className="flex-1 flex flex-col min-w-0"
        style={{ background: 'var(--win-bg)', color: 'var(--win-fg)' }}
      >
        {/* Top bar (solid opaque surface + crisp hairline so scrolling items never peek behind it) */}
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          style={{ background: 'var(--win-bg)' }}
          className={`os-win-topbar relative z-10 h-[52px] px-7 flex items-center justify-between border-b border-black/[0.07] shrink-0 select-none ${
            chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <span className="text-[15px] font-semibold tracking-tight">{REMINDERS_WINDOW_TITLE}</span>
        </div>

        <div className="flex-1 overflow-y-auto px-7 pt-6 pb-8 os-scroll">
          {/* Mobile quick switcher (hidden horizontal scrollbar) */}
          <div className="sm:hidden flex gap-1.5 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[{ id: 'all', title: 'All' }, { id: 'today', title: 'Today' }, ...lists].map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setViewMode(l.id)}
                className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium shrink-0 cursor-pointer ${
                  viewMode === l.id ? 'bg-[#007aff] text-white' : 'bg-black/6 dark:bg-white/10'
                }`}
              >
                {l.title}
              </button>
            ))}
          </div>

          <p className="text-[12.5px] mb-1" style={{ color: 'var(--win-sec)' }}>
            {REMINDERS_INTRO}
          </p>
          <h2
            className="text-[28px] font-bold tracking-tight leading-tight mb-5"
            style={{ color: viewMode === 'all' ? '#525257' : 'var(--win-fg)' }}
          >
            {pageHeading}
          </h2>

          {/* Flat section groups with 18px hollow circular checkboxes */}
          <div className="space-y-6">
            {visibleLists.length === 0 && (
              <div className="py-10 text-center text-[13px] opacity-55">
                No reminders yet.
              </div>
            )}
            {visibleLists.map((list) => (
              <section key={list.id}>
                <h3 className="text-[15px] font-bold tracking-tight" style={{ color: list.color }}>
                  {list.title}
                </h3>
                {list.subtitle && (
                  <p className="font-editorial text-[18px] leading-snug mt-0.5" style={{ color: 'var(--win-fg)' }}>
                    {list.subtitle}
                  </p>
                )}
                {list.note && (
                  <div className="text-[11px] mb-2" style={{ color: 'var(--win-sec)' }}>
                    {list.note}
                  </div>
                )}

                <div>
                  {list.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleItem(list.id, item.id)}
                      className="group relative w-full py-2.5 flex items-center gap-3 text-left hover:bg-black/[0.02] transition-colors cursor-pointer"
                    >
                      {/* Authentic macOS Reminders concentric radio-dot checkbox */}
                      <span
                        className="relative h-[18px] w-[18px] rounded-full flex items-center justify-center shrink-0 transition-colors duration-150"
                        style={{
                          border: item.done
                            ? `1.5px solid ${list.color}`
                            : '1.5px solid rgba(0, 0, 0, 0.25)',
                          background: '#ffffff',
                        }}
                      >
                        <span
                          className="h-[10px] w-[10px] rounded-full transition-transform duration-150 ease-out"
                          style={{
                            background: list.color,
                            transform: item.done ? 'scale(1)' : 'scale(0)',
                          }}
                        />
                      </span>
                      <span
                        className={`text-[13.5px] min-w-0 break-words transition-colors ${
                          item.done ? 'text-[#86868b] opacity-65' : ''
                        }`}
                      >
                        {item.text}
                      </span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 right-0 left-[30px] border-b border-black/[0.08]"
                      />
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*              Mail (Unified 44px macOS Compose Toolbar & Chrome)            */
/* -------------------------------------------------------------------------- */

export function MailApp() {
  const chrome = useWindowChrome()
  const [senderName, setSenderName] = useState('')
  const [from, setFrom] = useState('')
  const [topic, setTopic] = useState(MAIL_TOPICS[0])
  const [subject, setSubject] = useState(`${MAIL_TOPICS[0]} — ${MAIL_CONFIG.defaultSubjectSuffix}`)
  const [message, setMessage] = useState('')
  const [serifBody, setSerifBody] = useState(false)
  const [copied, setCopied] = useState(false)
  const [sent, setSent] = useState(false)
  const mailCopyTimerRef = useRef(null)
  const mailSentTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (mailCopyTimerRef.current) clearTimeout(mailCopyTimerRef.current)
      if (mailSentTimerRef.current) clearTimeout(mailSentTimerRef.current)
    }
  }, [])

  const handleCopy = () => {
    navigator.clipboard?.writeText(SITE_PROFILE.email).catch(() => {})
    setCopied(true)
    if (mailCopyTimerRef.current) clearTimeout(mailCopyTimerRef.current)
    mailCopyTimerRef.current = setTimeout(() => setCopied(false), 1800)
  }

  const handleTopicSelect = (nextTopic) => {
    setTopic(nextTopic)
    setSubject(`${nextTopic} — ${MAIL_CONFIG.defaultSubjectSuffix}`)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const finalSubject = subject.trim() || `${topic} — ${MAIL_CONFIG.defaultSubjectSuffix}`
    const nameClean = senderName.trim()
    const emailClean = from.trim()
    const signature = nameClean
      ? `${nameClean}${emailClean ? ` (${emailClean})` : ''}`
      : emailClean
    const bodyText = message.trim()
    const composedBody = signature
      ? bodyText
        ? `${bodyText}\n\n— ${signature}`
        : `— ${signature}`
      : bodyText
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE_PROFILE.email)}&su=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(composedBody)}`
    window.open(gmailUrl, '_blank', 'noopener,noreferrer')
    setSent(true)
    if (mailSentTimerRef.current) clearTimeout(mailSentTimerRef.current)
    mailSentTimerRef.current = setTimeout(() => setSent(false), 4500)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="h-full flex flex-col"
      style={{ background: 'var(--win-bg)', color: 'var(--win-fg)' }}
    >
      {/* Unified 44px macOS Mail toolbar matching reference 1-to-1 */}
      <div
        onPointerDown={chrome?.onDragStart}
        onDoubleClick={chrome?.onDoubleClick}
        className={`os-win-topbar relative h-[44px] px-4 bg-[#f6f6f7] border-b border-black/[0.10] flex items-center justify-between shrink-0 select-none ${
          chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex items-center gap-3 z-10">
          {chrome?.trafficLights}
          <button
            type="submit"
            title={sent ? 'Sent!' : 'Send'}
            aria-label="Send message"
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            className={`h-7 w-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
              sent
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'text-[#007aff] hover:bg-[#007aff]/12'
            }`}
          >
            {sent ? (
              <Check className="h-4 w-4" strokeWidth={2.4} />
            ) : (
              <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="currentColor" aria-hidden="true">
                <path d="M21.8 2.6a.9.9 0 0 0-.96-.18L2.6 10.1a.9.9 0 0 0 .06 1.68l7.35 2.75 2.75 7.35a.9.9 0 0 0 1.68.06l7.68-18.24a.9.9 0 0 0-.32-1.1ZM11.55 13.7l7.15-7.15-4.78 11.34-2.37-4.19Z" />
              </svg>
            )}
          </button>
        </div>

        <span className="pointer-events-none absolute inset-x-0 text-center text-[13.5px] font-semibold tracking-tight text-[#1d1d1f]">
          {sent ? 'Message Sent' : 'New Message'}
        </span>

        <button
          type="button"
          onClick={() => setSerifBody((v) => !v)}
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          title="Toggle font style"
          aria-label="Toggle font style"
          className={`z-10 h-7 px-2 rounded-md text-[12.5px] font-semibold transition-colors cursor-pointer ${
            serifBody
              ? 'bg-[#007aff]/14 text-[#007aff]'
              : 'text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-black/[0.06]'
          }`}
        >
          Aa
        </button>
      </div>

      {/* Full-width hairline-separated Apple Mail header rows */}
      <div className="text-[13px] shrink-0">
        <div className="border-b border-black/[0.09] px-5 py-[8px] flex items-center gap-2.5">
          <span className="w-[54px] text-[12.5px] shrink-0 text-[#6e6e73]">
            From:
          </span>
          <div className="flex-1 grid grid-cols-2 gap-4 min-w-0">
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Your name"
              className="bg-transparent text-[#1d1d1f] focus:outline-none placeholder:text-black/45 min-w-0"
            />
            <input
              type="email"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="you@email.com"
              className="bg-transparent text-[#1d1d1f] focus:outline-none placeholder:text-black/45 min-w-0"
            />
          </div>
        </div>

        <div className="border-b border-black/[0.09] px-5 py-[8px] flex items-center gap-2.5">
          <span className="w-[54px] text-[12.5px] shrink-0 text-[#6e6e73]">
            To:
          </span>
          <div className="flex-1 flex items-center gap-2 min-w-0">
            <span className="bg-[#007aff]/[0.12] text-[#0066cc] rounded-full px-2.5 py-0.5 text-[12.5px] font-medium shrink-0">
              {SITE_PROFILE.fullName}
            </span>
            <span className="text-[12.5px] text-[#6e6e73] truncate">
              {SITE_PROFILE.email}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="text-[12px] font-medium text-[#6e6e73] hover:text-[#1d1d1f] transition-colors cursor-pointer shrink-0"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="border-b border-black/[0.09] px-5 py-[8px] flex items-center gap-2.5 flex-wrap">
          <span className="w-[54px] text-[12.5px] shrink-0 text-[#6e6e73]">
            About:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {MAIL_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleTopicSelect(t)}
                className={`px-3 py-0.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                  topic === t
                    ? 'bg-[#007aff] text-white'
                    : 'bg-black/[0.06] hover:bg-black/[0.10] text-[#3a3a3c]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="border-b border-black/[0.09] px-5 py-[8px] flex items-center gap-2.5">
          <span className="w-[54px] text-[12.5px] shrink-0 text-[#6e6e73]">
            Subject:
          </span>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={`${topic} — ${MAIL_CONFIG.defaultSubjectSuffix}`}
            className="flex-1 bg-transparent text-[#1d1d1f] focus:outline-none placeholder:text-black/45"
          />
        </div>
      </div>

      {/* Subtle mailto confirmation banner (never clears user's draft) */}
      {sent && (
        <div className="mx-5 mt-2.5 px-3 py-2 rounded-[9px] bg-[#007aff]/12 text-[#0066cc] text-[12px] flex items-center justify-between gap-2 shrink-0">
          <span>{MAIL_CONFIG.sentMessage}</span>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="text-[11px] font-semibold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Borderless full-height message canvas */}
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={MAIL_CONFIG.topicPlaceholders?.[topic] ?? MAIL_CONFIG.bodyPlaceholder}
        className={`flex-1 min-h-0 w-full resize-none bg-transparent text-[#1d1d1f] px-5 py-4 leading-[1.6] focus:outline-none placeholder:text-black/45 os-scroll ${
          serifBody ? 'font-editorial text-[19px]' : 'text-[13.5px]'
        }`}
      />

      {/* Editorial reference footer */}
      <div className="bg-black/[0.03] border-t border-black/[0.09] px-5 py-4 shrink-0">
        <p className="font-editorial text-[18px] leading-[1.3] text-[#1d1d1f] whitespace-pre-line">
          {MAIL_CONFIG.footerHeadline}
        </p>
        <div className="text-[11.5px] text-[#6e6e73] mt-2">
          {MAIL_CONFIG.footerNote}
        </div>
        <div className="mt-1.5 flex flex-wrap gap-4">
          {SITE_PROFILE.socials.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12.5px] text-[#007aff] hover:underline font-medium"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </form>
  )
}

/* -------------------------------------------------------------------------- */
/*                       Trash (Dark List-View Window)                        */
/* -------------------------------------------------------------------------- */

export function TrashApp() {
  const chrome = useWindowChrome()
  const [notice, setNotice] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)

  const handleEmpty = () => {
    setNotice(true)
    setShakeKey((k) => k + 1)
  }

  return (
    <div className="h-full flex flex-col bg-[#1e1e20] text-[#f5f5f7]">
      {/* Unified 44px dark header bar */}
      <div
        onPointerDown={chrome?.onDragStart}
        onDoubleClick={chrome?.onDoubleClick}
        className={`h-[44px] px-4 flex items-center justify-between os-hairline-b shrink-0 select-none bg-[#26262a] ${
          chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex items-center gap-3">
          {chrome?.trafficLights}
          <span className="text-[14px] font-semibold tracking-tight text-white">Trash</span>
        </div>
        <button
          type="button"
          onClick={handleEmpty}
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          className="px-3 py-1 rounded-[6px] bg-white/10 hover:bg-white/16 border border-white/10 text-[12px] font-medium text-white transition-colors cursor-pointer"
        >
          Empty
        </button>
      </div>

      {notice && (
        <div
          key={shakeKey}
          className="animate-os-shake mx-4 mt-3 px-3.5 py-2 rounded-[9px] bg-amber-500/15 shadow-[inset_0_0_0_0.5px_rgba(245,158,11,0.45)] flex items-center justify-between gap-2 text-[12px] text-amber-200 shrink-0"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              <strong>{TRASH_EMPTY_MESSAGE}</strong> {TRASH_ITEMS.length} items are still here.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(false)}
            className="text-[11px] font-semibold underline cursor-pointer shrink-0"
          >
            OK
          </button>
        </div>
      )}

      {/* Clean 3-column dark list-view table */}
      <div className="flex-1 overflow-auto os-scroll px-2 py-1">
        <div className="grid grid-cols-[minmax(0,1.4fr)_105px_minmax(0,1.5fr)] gap-3 px-3 py-1.5 text-[11.5px] font-medium text-white/45 border-b border-white/[0.08] select-none">
          <span>Name</span>
          <span>Kind</span>
          <span>Note</span>
        </div>
        <div>
          {TRASH_ITEMS.map((item) => {
            const ItemIcon =
              item.iconType === 'folder'
                ? FolderIcon
                : item.iconType === 'pdf'
                  ? PdfFileIcon
                  : TextFileIcon
            return (
              <div
                key={item.id}
                className="grid grid-cols-[minmax(0,1.4fr)_105px_minmax(0,1.5fr)] gap-3 items-center px-3 py-[9px] border-b border-white/[0.08] hover:bg-white/[0.04] transition-colors text-[12.5px]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-[18px] h-[18px] shrink-0 flex items-center justify-center">
                    <ItemIcon className="w-full h-full" />
                  </span>
                  <span className="font-semibold text-white truncate">{item.name}</span>
                </div>
                <span className="text-white/55 truncate">{item.kind}</span>
                <span className="text-white/55 truncate">{item.note}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Centered muted footer */}
      <div className="h-[26px] px-4 os-hairline-t flex items-center justify-center text-[11.5px] text-white/45 shrink-0 select-none">
        {TRASH_ITEMS.length} items
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                    About Atharv & Per-App About Dialogs                    */
/* -------------------------------------------------------------------------- */

const ABOUT_ICON_MAP = {
  finder: FinderIcon,
  safari: SafariIcon,
  projects: ProjectsIcon,
  terminal: TerminalIcon,
  notes: NotesIcon,
  music: MusicIcon,
  reminders: RemindersIcon,
  mail: MailIcon,
  trash: TrashIcon,
  settings: SettingsIcon,
}

export function AboutApp({ onOpenApp }) {
  const chrome = useWindowChrome()

  return (
    <div className="relative h-full flex flex-col items-center justify-between px-6 pt-10 pb-5 text-center">
      {chrome?.trafficLights && (
        <div
          onPointerDown={chrome.onDragStart}
          className="absolute top-0 inset-x-0 h-[38px] px-4 flex items-center cursor-grab active:cursor-grabbing"
        >
          {chrome.trafficLights}
        </div>
      )}

      <div className="flex flex-col items-center">
        <div
          aria-label={SITE_PROFILE.brand}
          className="font-wordmark text-[30px] leading-none cursor-default"
        >
          <BrandWordmark text={SITE_PROFILE.brand} />
        </div>
        <div className="text-[14px] font-bold mt-2.5 tracking-tight">
          {SITE_PROFILE.fullName}
        </div>
        <div className="font-editorial text-[19px] leading-tight opacity-80 mt-0.5">
          {SITE_PROFILE.tagline}
        </div>
        <div className="text-[11.5px] opacity-55 mt-1">
          {SITE_PROFILE.locationFooter}
        </div>
      </div>

      <table className="w-full max-w-[268px] my-3 text-[11.5px] leading-[1.45] border-separate border-spacing-y-[4px]">
        <tbody>
          {ABOUT_SPECS.map((spec) => (
            <tr key={spec.id ?? spec.label}>
              <td className="pr-2.5 text-right font-medium opacity-55 whitespace-nowrap align-top">
                {spec.label}
              </td>
              <td className="text-left font-medium whitespace-nowrap align-top">
                {spec.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={() => onOpenApp('mail')}
          className="px-4 py-1 rounded-full text-[12px] font-medium bg-white/[0.12] hover:bg-white/[0.18] text-white shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.14)] transition-colors cursor-pointer"
        >
          More Info…
        </button>
        <div className="text-[10.5px] text-white/45">
          {ABOUT_COPYRIGHT}.
        </div>
      </div>
    </div>
  )
}

export function AboutSingleApp({ appId = 'finder', onOpen }) {
  const chrome = useWindowChrome()
  const info = APP_ABOUT[appId] ?? APP_ABOUT.finder
  const AppIcon = ABOUT_ICON_MAP[appId] ?? FinderIcon

  return (
    <div className="relative h-full flex flex-col items-center justify-between px-6 pt-10 pb-5 text-center">
      {chrome?.trafficLights && (
        <div
          onPointerDown={chrome.onDragStart}
          className="absolute top-0 inset-x-0 h-[38px] px-4 flex items-center cursor-grab active:cursor-grabbing"
        >
          {chrome.trafficLights}
        </div>
      )}

      <div className="flex flex-col items-center">
        <div className="w-[68px] h-[68px] drop-shadow-[0_8px_16px_rgba(0,0,0,0.24)]">
          <AppIcon className="w-full h-full" />
        </div>
        <h3 className="text-[17px] font-bold tracking-tight mt-3 leading-tight">
          {info.name}
        </h3>
        <div className="font-editorial text-[19px] leading-tight opacity-78 mt-0.5">
          {info.subtitle}
        </div>
        <div className="text-[11.5px] opacity-52 mt-2">
          Part of {SITE_PROFILE.brand}.
        </div>
      </div>

      <div className="flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={onOpen}
          className="px-4 py-1 rounded-full text-[12px] font-medium bg-white/[0.12] hover:bg-white/[0.18] text-white shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.14)] transition-colors cursor-pointer"
        >
          Open {info.name}
        </button>
        <div className="text-[10.5px] text-white/45">
          {ABOUT_COPYRIGHT}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                System Settings (Full Dark Mode Coherence)                  */
/* -------------------------------------------------------------------------- */

const SETTINGS_TABS = [
  { id: 'appearance', label: 'Appearance', icon: Sun },
  { id: 'wallpaper', label: 'Wallpaper', icon: ImageIcon },
  { id: 'dock', label: 'Desktop & Dock', icon: Sliders },
  { id: 'displays', label: 'Displays', icon: Monitor },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
]

export function SettingsApp({
  appearance,
  onToggleAppearance,
  wallpaperMode,
  onSelectWallpaper,
  onToggleWallpaper,
  hideDock,
  onToggleHideDock,
  hideBioCard,
  onToggleHideBioCard,
  brightness,
  onBrightnessChange,
  reduceMotion,
  onToggleReduceMotion,
}) {
  const chrome = useWindowChrome()
  const [tab, setTab] = useState('appearance')
  const isDark = appearance === 'dark'
  const activeTabLabel = SETTINGS_TABS.find((t) => t.id === tab)?.label ?? 'Settings'

  return (
    <div className="flex h-full overflow-hidden">
      {!chrome?.isPhone && (
        <aside className="os-finder-sidebar os-hairline-r w-[206px] shrink-0 flex flex-col select-none">
          <div
            onPointerDown={chrome?.onDragStart}
            onDoubleClick={chrome?.onDoubleClick}
            className={`h-[52px] px-[20px] flex items-center shrink-0 ${
              chrome?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
            }`}
          >
            {chrome?.trafficLights}
          </div>
          <nav className="px-2.5 pb-4 space-y-0.5 flex-1 overflow-auto os-scroll">
            {SETTINGS_TABS.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  style={!active ? { color: 'var(--sbar-fg)' } : undefined}
                  className={`w-full px-2.5 py-[6px] rounded-[7px] flex items-center gap-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#007aff] text-white'
                      : 'hover:bg-black/6 dark:hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 opacity-90" />
                  <span className="truncate">{t.label}</span>
                </button>
              )
            })}
          </nav>
        </aside>
      )}

      <div
        className="flex-1 flex flex-col min-w-0"
        style={{ background: 'var(--win-sub)', color: 'var(--win-fg)' }}
      >
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          style={{ background: 'var(--win-bar)' }}
          className={`os-win-topbar h-[52px] px-5 os-hairline-b flex items-center shrink-0 select-none ${
            chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <span className="text-[15px] font-semibold tracking-tight">{activeTabLabel}</span>
        </div>

        <div className="flex-1 p-5 overflow-auto os-scroll space-y-4">
          <div className="sm:hidden flex gap-1.5 overflow-x-auto pb-1">
            {SETTINGS_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium shrink-0 cursor-pointer ${
                  tab === t.id ? 'bg-[#007aff] text-white' : 'bg-black/8 dark:bg-white/10'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'appearance' && (
            <div className="space-y-3">
              <p className="text-[12.5px]" style={{ color: 'var(--win-sec)' }}>
                Chrome, panels, Dock, and apps follow Light and Dark appearance while Terminal keeps its classic dark look.
              </p>
              <div className="grid grid-cols-2 gap-3 max-w-sm">
                <button
                  type="button"
                  onClick={() => isDark && onToggleAppearance()}
                  style={{ background: 'var(--win-card)', color: 'var(--win-fg)' }}
                  className={`rounded-xl p-3.5 text-left cursor-pointer ${
                    !isDark
                      ? 'shadow-[0_0_0_2px_#007aff]'
                      : 'shadow-[0_0_0_0.5px_var(--win-sep)]'
                  }`}
                >
                  <Sun className="h-5 w-5 text-amber-500 mb-2" />
                  <div className="font-semibold text-[13px]">Light</div>
                </button>
                <button
                  type="button"
                  onClick={() => !isDark && onToggleAppearance()}
                  style={{ background: 'var(--win-card)', color: 'var(--win-fg)' }}
                  className={`rounded-xl p-3.5 text-left cursor-pointer ${
                    isDark
                      ? 'shadow-[0_0_0_2px_#007aff]'
                      : 'shadow-[0_0_0_0.5px_var(--win-sep)]'
                  }`}
                >
                  <Moon className="h-5 w-5 text-indigo-400 mb-2" />
                  <div className="font-semibold text-[13px]">Dark</div>
                </button>
              </div>
            </div>
          )}

          {tab === 'wallpaper' && (
            <div className="space-y-3 max-w-md">
              <div className="grid grid-cols-2 gap-3">
                {WALLPAPERS.map((wp) => {
                  const selected = wallpaperMode === wp.id
                  const toneLabel = getWallpaperTone(wp) === 'night' ? 'Night' : 'Day'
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
                      style={{ background: 'var(--win-card)', color: 'var(--win-fg)' }}
                      className={`group rounded-xl overflow-hidden text-left cursor-pointer transition-[box-shadow,transform] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff] ${
                        selected
                          ? 'shadow-[0_0_0_2px_#007aff,0_6px_16px_rgba(0,122,255,0.18)]'
                          : 'shadow-[0_0_0_0.5px_var(--win-sep)] hover:shadow-[0_4px_14px_rgba(0,0,0,0.12),0_0_0_0.5px_var(--win-sep)]'
                      }`}
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-black/10">
                        <img
                          src={wp.src}
                          alt={wp.label}
                          loading="lazy"
                          decoding="async"
                          style={{ objectPosition: wp.position || '50% 50%' }}
                          className={`h-full w-full object-cover ${wp.pixelArt ? 'wp-pixel-art' : ''}`}
                        />
                        {selected && (
                          <span
                            aria-hidden="true"
                            className="absolute top-2 right-2 h-5 w-5 rounded-full bg-[#007aff] text-white inline-flex items-center justify-center shadow-sm"
                          >
                            <Check className="h-3 w-3" strokeWidth={2.8} />
                          </span>
                        )}
                      </div>
                      <div className="px-2.5 py-2 flex items-baseline justify-between gap-2">
                        <span className="text-[12.5px] font-semibold truncate">{wp.label}</span>
                        <span className="text-[10.5px] opacity-60 shrink-0">{toneLabel}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {tab === 'dock' && (
            <div className="space-y-3 max-w-sm">
              <label
                style={{ background: 'var(--win-card)', color: 'var(--win-fg)' }}
                className="rounded-xl shadow-[0_0_0_0.5px_var(--win-sep)] p-3 flex items-center justify-between cursor-pointer"
              >
                <span className="text-[13px] font-medium">Hide Dock</span>
                <input type="checkbox" checked={hideDock} onChange={onToggleHideDock} className="accent-[#007aff]" />
              </label>
              <label
                style={{ background: 'var(--win-card)', color: 'var(--win-fg)' }}
                className="rounded-xl shadow-[0_0_0_0.5px_var(--win-sep)] p-3 flex items-center justify-between cursor-pointer"
              >
                <span className="text-[13px] font-medium">Hide Bio Card</span>
                <input type="checkbox" checked={hideBioCard} onChange={onToggleHideBioCard} className="accent-[#007aff]" />
              </label>
            </div>
          )}

          {tab === 'displays' && (
            <div
              style={{ background: 'var(--win-card)', color: 'var(--win-fg)' }}
              className="rounded-xl shadow-[0_0_0_0.5px_var(--win-sep)] p-3.5 space-y-2 max-w-sm"
            >
              <div className="flex items-center justify-between text-[13px] font-medium">
                <span>Brightness</span>
                <span className="tabular-nums" style={{ color: 'var(--win-sec)' }}>
                  {brightness}%
                </span>
              </div>
              <input
                type="range"
                min={35}
                max={100}
                value={brightness}
                onChange={(e) => onBrightnessChange(Number(e.target.value))}
                className="w-full accent-[#007aff]"
              />
            </div>
          )}

          {tab === 'accessibility' && (
            <label
              style={{ background: 'var(--win-card)', color: 'var(--win-fg)' }}
              className="rounded-xl shadow-[0_0_0_0.5px_var(--win-sep)] p-3 flex items-center justify-between cursor-pointer max-w-sm"
            >
              <div>
                <div className="text-[13px] font-medium flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                  Reduce Motion
                </div>
                <div className="text-[11px]" style={{ color: 'var(--win-sec)' }}>
                  Disables desktop transitions and animations.
                </div>
              </div>
              <input type="checkbox" checked={reduceMotion} onChange={onToggleReduceMotion} className="accent-[#007aff]" />
            </label>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*     Projects (macOS Sequoia Light — Flagship Interactive Bento Showcase)   */
/* -------------------------------------------------------------------------- */

const PROJECT_EASE_OUT = [0.23, 1, 0.32, 1]
const PROJECT_IOS_SHEET = [0.32, 0.72, 0, 1]
const PROJECT_PILL_SPRING = { type: 'spring', stiffness: 480, damping: 36, mass: 0.75 }
const PROJECT_PRESS_SPRING = { type: 'spring', stiffness: 520, damping: 34, mass: 0.65 }

const PROJECT_FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'ongoing', label: 'In progress' },
]

const PROJECT_STATUS_DOT = {
  shipped: 'bg-emerald-500',
  active: 'bg-[#007aff]',
  building: 'bg-amber-500',
}

const PROJECT_ICON_MAP = {
  layers: {
    Icon: Layers,
    bg: 'bg-gradient-to-b from-[#2f3640] to-[#17191e]',
    fg: 'text-white',
    ring: 'shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_6px_rgba(23,25,30,0.22)]',
  },
  monitor: {
    Icon: Monitor,
    bg: 'bg-gradient-to-b from-[#2d93ff] to-[#0066e0]',
    fg: 'text-white',
    ring: 'shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_2px_6px_rgba(0,102,224,0.26)]',
  },
  compass: {
    Icon: Compass,
    bg: 'bg-gradient-to-b from-[#6e6e77] to-[#45454d]',
    fg: 'text-white',
    ring: 'shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_2px_6px_rgba(69,69,77,0.2)]',
  },
}

const PROJECT_SPEC_ICONS = {
  isolation: Layers,
  storage: Database,
  sync: GitBranch,
  timers: Clock,
  visuals: BarChart2,
  windows: Monitor,
  data: Database,
  routing: Link2,
  surfaces: Palette,
  terminal: Terminal,
  'rule-1': Shield,
  'rule-2': Code2,
  status: Compass,
}

function ProjectIconBadge({ iconKey, size = 'md' }) {
  const entry = PROJECT_ICON_MAP[iconKey] ?? PROJECT_ICON_MAP.layers
  const BadgeIcon = entry.Icon
  const dim =
    size === 'sm'
      ? 'w-[34px] h-[34px] rounded-[9px]'
      : size === 'lg'
        ? 'w-11 h-11 rounded-[12px]'
        : 'w-9 h-9 rounded-[10px]'
  const ic = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-[18px] w-[18px]'
  return (
    <span
      aria-hidden="true"
      className={`${dim} ${entry.bg} ${entry.fg} ${entry.ring} shrink-0 inline-flex items-center justify-center`}
    >
      <BadgeIcon className={ic} strokeWidth={1.9} />
    </span>
  )
}

function CopyCheckMorph({ copied, idleIcon = 'copy' }) {
  const IdleIcon = idleIcon === 'link' ? Link2 : Copy
  return (
    <AnimatePresence mode="wait" initial={false}>
      {copied ? (
        <motion.span
          key="check"
          initial={{ opacity: 0, scale: 0.72, filter: 'blur(1.5px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.78, filter: 'blur(1px)' }}
          transition={{ duration: 0.11, ease: PROJECT_EASE_OUT }}
          className="inline-flex items-center"
        >
          <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
        </motion.span>
      ) : (
        <motion.span
          key="idle"
          initial={{ opacity: 0, scale: 0.78, filter: 'blur(1.5px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.78, filter: 'blur(1px)' }}
          transition={{ duration: 0.11, ease: PROJECT_EASE_OUT }}
          className="inline-flex items-center"
        >
          <IdleIcon className="h-3.5 w-3.5 shrink-0 text-[#52525b]" strokeWidth={1.95} aria-hidden="true" />
        </motion.span>
      )}
    </AnimatePresence>
  )
}

/* Interactive Mini-Stage 1: JEE Study Lab (live tabs, synced tasks, timer, sparkline) */
const DEMO_LAB_TABS = [
  { id: 'planner', label: 'Planner' },
  { id: 'focus', label: 'Focus' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'mocks', label: 'Mocks' },
]

const DEMO_LAB_TASKS = [
  { id: 'rot', subject: 'Physics', label: 'Rotational Motion · lec 04', baseDone: 6 },
  { id: 'elc', subject: 'Chemistry', label: 'Electrochemistry · DPP 03', baseDone: 5 },
  { id: 'def', subject: 'Maths', label: 'Definite Integrals · PYQs', baseDone: 4 },
]

const DEMO_MOCK_CURVE = [
  { label: 'M1', value: 142 },
  { label: 'M2', value: 164 },
  { label: 'M3', value: 158 },
  { label: 'M4', value: 186 },
  { label: 'M5', value: 204 },
]

function StudyLabInteractiveStage() {
  const [labTab, setLabTab] = useState('planner')
  const [doneMap, setDoneMap] = useState({ rot: true, elc: false, def: false })
  const [timerMode, setTimerMode] = useState('pomodoro')
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [hoveredMock, setHoveredMock] = useState(4)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => clearInterval(id)
  }, [running])

  const totalDone = Object.values(doneMap).filter(Boolean).length
  const totalChaptersPct = Math.round(((15 + totalDone) / 24) * 100)
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')
  const modeTotal = timerMode === 'pomodoro' ? 25 * 60 : 50 * 60
  const ringProgress = Math.max(0, Math.min(1, secondsLeft / modeTotal))
  const ringCircumference = 2 * Math.PI * 30

  const toggleTask = (taskId) => {
    setDoneMap((prev) => ({ ...prev, [taskId]: !prev[taskId] }))
  }

  const switchMode = (nextMode) => {
    setRunning(false)
    setTimerMode(nextMode)
    setSecondsLeft(nextMode === 'pomodoro' ? 25 * 60 : 50 * 60)
  }

  // Normalized SVG sparkline coordinates (viewBox 0 0 360 112)
  const mockPoints = DEMO_MOCK_CURVE.map((pt, i) => ({
    ...pt,
    x: 24 + i * 78,
    y: 92 - ((pt.value - 120) / 105) * 70,
  }))
  const sparkPath = mockPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaPath = `${sparkPath} L ${mockPoints[mockPoints.length - 1].x} 96 L ${mockPoints[0].x} 96 Z`

  return (
    <div className="w-full rounded-[16px] bg-[#121318] border border-black/[0.16] text-[#f5f5f7] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_38px_-18px_rgba(18,19,24,0.52)] overflow-hidden">
      {/* Mini app chrome bar */}
      <div className="h-[38px] px-3.5 border-b border-white/[0.08] bg-white/[0.025] flex items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/90" />
        </div>

        {/* Shared-element layoutId mini tabs */}
        <div
          role="tablist"
          aria-label="Interactive Study Lab preview tabs"
          className="flex items-center gap-0.5 bg-white/[0.05] p-[2px] rounded-[8px] border border-white/[0.07] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {DEMO_LAB_TABS.map((t) => {
            const active = labTab === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLabTab(t.id)}
                className={`relative px-2.5 py-[3px] rounded-[6px] text-[11px] font-medium transition-colors duration-150 cursor-pointer shrink-0 touch-manipulation ${
                  active ? 'text-[#121318]' : 'text-white/65 hover:text-white'
                } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70`}
              >
                {active && (
                  <motion.span
                    layoutId="study-lab-mini-tab"
                    transition={PROJECT_PILL_SPRING}
                    className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)]"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            )
          })}
        </div>

        <span className="hidden sm:inline font-mono-os text-[10px] text-white/45 shrink-0">
          sample demo
        </span>
      </div>

      {/* Live interactive workspace content */}
      <div className="p-4 sm:p-5 min-h-[178px] flex flex-col justify-between">
        <AnimatePresence mode="wait" initial={false}>
          {labTab === 'planner' && (
            <motion.div
              key="planner"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: PROJECT_EASE_OUT }}
              className="space-y-3"
            >
              <div className="space-y-1.5">
                {DEMO_LAB_TASKS.map((task) => {
                  const checked = Boolean(doneMap[task.id])
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className={`w-full px-3 py-2 rounded-[9px] border flex items-center justify-between gap-3 text-left transition-[background-color,border-color,transform] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] cursor-pointer touch-manipulation ${
                        checked
                          ? 'bg-emerald-500/[0.08] border-emerald-400/25'
                          : 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.07]'
                      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`h-4 w-4 rounded-full border shrink-0 flex items-center justify-center transition-colors duration-150 ${
                            checked
                              ? 'bg-emerald-400 border-emerald-400 text-[#0c1a14]'
                              : 'border-white/30'
                          }`}
                        >
                          {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </span>
                        <span
                          className={`text-[12.5px] font-medium truncate transition-colors ${
                            checked ? 'text-white/55 line-through' : 'text-white/92'
                          }`}
                        >
                          {task.label}
                        </span>
                      </span>
                      <span className="font-mono-os text-[10px] text-white/45 shrink-0 hidden sm:inline">
                        {task.subject}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="pt-2 border-t border-white/[0.07] space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-white/60">
                    Synced chapter progress <span className="font-mono-os text-white/40">(SYAPI.sync)</span>
                  </span>
                  <span className="font-mono-os text-emerald-300 tabular-nums">{totalChaptersPct}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: totalChaptersPct / 100 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full w-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {labTab === 'focus' && (
            <motion.div
              key="focus"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: PROJECT_EASE_OUT }}
              className="flex flex-col sm:flex-row items-center justify-between gap-4 py-1"
            >
              <div className="flex items-center gap-4">
                <div className="relative h-[74px] w-[74px] shrink-0">
                  <svg viewBox="0 0 74 74" className="h-full w-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="37"
                      cy="37"
                      r="30"
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="4.5"
                    />
                    <circle
                      cx="37"
                      cy="37"
                      r="30"
                      fill="none"
                      stroke={running ? '#34d399' : '#38bdf8'}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringCircumference * (1 - ringProgress)}
                      className="transition-[stroke-dashoffset,stroke] duration-300"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center font-mono-os text-[13px] font-semibold tabular-nums">
                    {mins}:{secs}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="text-[13px] font-semibold text-white">
                    {running ? 'Session running' : 'Ready when you are'}
                  </div>
                  <div className="text-[11.5px] text-white/55">
                    Timestamp-based timer, immune to tab throttling.
                  </div>
                  <div className="flex items-center gap-1 pt-0.5">
                    {['pomodoro', 'deep'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => switchMode(m)}
                        className={`px-2 py-[2px] rounded-[5px] text-[10.5px] font-medium cursor-pointer transition-colors ${
                          timerMode === m
                            ? 'bg-white/15 text-white'
                            : 'text-white/50 hover:text-white/80'
                        }`}
                      >
                        {m === 'pomodoro' ? '25m' : '50m'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="h-8 px-3.5 rounded-[8px] bg-white text-[#121318] text-[12px] font-semibold inline-flex items-center gap-1.5 hover:bg-white/90 active:scale-[0.97] transition-[background-color,transform] duration-[140ms] cursor-pointer touch-manipulation"
                >
                  {running ? (
                    <>
                      <Pause className="h-3 w-3" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Start</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false)
                    setSecondsLeft(modeTotal)
                  }}
                  aria-label="Reset timer"
                  className="h-8 w-8 rounded-[8px] border border-white/[0.12] bg-white/[0.05] text-white/75 hover:text-white hover:bg-white/[0.1] inline-flex items-center justify-center active:scale-[0.97] transition-[background-color,color,transform] duration-[140ms] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {labTab === 'syllabus' && (
            <motion.div
              key="syllabus"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: PROJECT_EASE_OUT }}
              className="space-y-3 py-1"
            >
              {DEMO_LAB_TASKS.map((item) => {
                const done = item.baseDone + (doneMap[item.id] ? 1 : 0)
                const total = 8
                const pct = Math.round((done / total) * 100)
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-medium text-white/90">{item.subject}</span>
                      <span className="font-mono-os text-[11px] text-white/55 tabular-nums">
                        {done}/{total} chapters · {pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{ scaleX: pct / 100 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        style={{ transformOrigin: 'left center' }}
                        className="h-full w-full rounded-full bg-sky-400"
                      />
                    </div>
                  </div>
                )
              })}
              <p className="text-[11px] text-white/45 pt-0.5">
                Tip: toggle tasks in Planner and watch these bars update live.
              </p>
            </motion.div>
          )}

          {labTab === 'mocks' && (
            <motion.div
              key="mocks"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: PROJECT_EASE_OUT }}
              className="space-y-2"
            >
              <div className="flex items-baseline justify-between text-[12px]">
                <span className="text-white/70">Trajectory curve (sample data)</span>
                <span className="font-mono-os text-sky-300 tabular-nums">
                  {DEMO_MOCK_CURVE[hoveredMock]?.label}: {DEMO_MOCK_CURVE[hoveredMock]?.value}/300
                </span>
              </div>
              <svg viewBox="0 0 360 112" className="w-full h-[108px] overflow-visible" role="img" aria-label="Sample mock score sparkline">
                <defs>
                  <linearGradient id="slSparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[28, 60, 92].map((y) => (
                  <line key={y} x1="16" y1={y} x2="344" y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                ))}
                <motion.path
                  d={areaPath}
                  fill="url(#slSparkFill)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.28, ease: PROJECT_EASE_OUT }}
                />
                <motion.path
                  d={sparkPath}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: PROJECT_EASE_OUT }}
                />
                {mockPoints.map((pt, i) => {
                  const active = hoveredMock === i
                  return (
                    <g
                      key={pt.label}
                      onMouseEnter={() => setHoveredMock(i)}
                      onClick={() => setHoveredMock(i)}
                      className="cursor-pointer"
                    >
                      <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={active ? 5 : 3.5}
                        fill={active ? '#ffffff' : '#38bdf8'}
                        stroke="#121318"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y="108"
                        textAnchor="middle"
                        fill={active ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.45)'}
                        fontSize="10"
                        fontFamily="ui-monospace, monospace"
                      >
                        {pt.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* Interactive Mini-Stage 2: athrvv desktop (3D spring parallax, focusable windows, dock magnify) */
const MINI_DOCK_APPS = [
  { id: 'finder', label: 'Finder', color: '#38bdf8' },
  { id: 'safari', label: 'Safari', color: '#2563eb' },
  { id: 'projects', label: 'Projects', color: '#4f46e5' },
  { id: 'terminal', label: 'Terminal', color: '#18181b' },
  { id: 'notes', label: 'Notes', color: '#facc15' },
  { id: 'music', label: 'Music', color: '#fa2d48' },
]

function DesktopOSInteractiveStage() {
  const [frontWin, setFrontWin] = useState('notes')
  const [hoveredDock, setHoveredDock] = useState(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-4.5, 4.5]), { stiffness: 220, damping: 26 })
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [3.5, -3.5]), { stiffness: 220, damping: 26 })

  const handleStageMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    rawX.set((e.clientX - rect.left) / rect.width - 0.5)
    rawY.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleStageLeave = () => {
    rawX.set(0)
    rawY.set(0)
    setHoveredDock(null)
  }

  return (
    <div
      onPointerMove={handleStageMove}
      onPointerLeave={handleStageLeave}
      style={{ perspective: 900 }}
      className="w-full rounded-[16px] overflow-hidden border border-black/[0.12] bg-gradient-to-br from-[#101530] via-[#1c234a] to-[#0d1126] p-3.5 sm:p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_16px_38px_-18px_rgba(16,21,48,0.55)]"
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="w-full flex flex-col gap-3"
      >
        {/* Mini Menu Bar */}
        <div className="h-[20px] px-2.5 rounded-[6px] bg-black/35 border border-white/[0.08] flex items-center justify-between text-[9.5px] text-white/85 select-none">
          <div className="flex items-center gap-2">
            <span className="font-wordmark text-[9px] tracking-tight">athrvv</span>
            <span className="opacity-65 hidden sm:inline capitalize">{frontWin}</span>
          </div>
          <span className="font-mono-os text-white/60">Delhi · IST</span>
        </div>

        {/* Interactive Focusable Mini-Windows */}
        <div className="relative h-[138px] w-full">
          {/* Frosted Bio Chip */}
          <button
            type="button"
            onClick={() => setFrontWin('bio')}
            aria-label="Focus mini Bio card"
            style={{ zIndex: frontWin === 'bio' ? 30 : 10 }}
            className={`absolute left-0 top-1 w-[40%] sm:w-[32%] rounded-[11px] border p-2.5 text-left transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${
              frontWin === 'bio'
                ? 'bg-white/18 border-white/35 shadow-[0_14px_30px_rgba(0,0,0,0.42)] -translate-y-0.5'
                : 'bg-white/10 border-white/15 hover:bg-white/14'
            }`}
          >
            <div className="font-wordmark text-[13px] text-white leading-none">athrvv</div>
            <div className="font-editorial text-[11px] text-white/80 mt-1 leading-tight truncate">
              websites that don’t yell.
            </div>
            <div className="h-1 w-4/5 rounded-full bg-white/35 mt-2" />
            <div className="h-1 w-2/3 rounded-full bg-white/20 mt-1" />
          </button>

          {/* Mini Notes Window (Light) */}
          <button
            type="button"
            onClick={() => setFrontWin('notes')}
            aria-label="Focus mini Notes window"
            style={{ zIndex: frontWin === 'notes' ? 30 : 15 }}
            className={`absolute right-0 sm:right-[14%] top-0 w-[64%] sm:w-[50%] h-[108px] rounded-[10px] bg-white border text-left overflow-hidden transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${
              frontWin === 'notes'
                ? 'border-white/80 shadow-[0_16px_36px_rgba(0,0,0,0.46)] -translate-y-0.5'
                : 'border-black/15 shadow-[0_8px_20px_rgba(0,0,0,0.28)] opacity-92'
            }`}
          >
            <div className="h-[18px] px-2 bg-[#f5f5f7] border-b border-black/[0.07] flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#febc2e]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
              <span className="ml-1.5 text-[8.5px] font-medium text-[#52525b]">Notes</span>
            </div>
            <div className="p-2.5 space-y-1.5">
              <div className="text-[11px] font-bold text-[#1d1d1f] tracking-tight leading-none">
                hello, world
              </div>
              <div className="h-1 w-full rounded-full bg-black/[0.09]" />
              <div className="h-1 w-5/6 rounded-full bg-black/[0.07]" />
              <div className="h-1 w-3/4 rounded-full bg-black/[0.06]" />
            </div>
          </button>

          {/* Mini Terminal Window (Dark) */}
          <button
            type="button"
            onClick={() => setFrontWin('terminal')}
            aria-label="Focus mini Terminal window"
            style={{ zIndex: frontWin === 'terminal' ? 30 : 20 }}
            className={`absolute left-[18%] sm:left-[38%] bottom-0 w-[68%] sm:w-[58%] h-[78px] rounded-[10px] bg-[#16161a]/95 border text-left overflow-hidden transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${
              frontWin === 'terminal'
                ? 'border-white/30 shadow-[0_16px_36px_rgba(0,0,0,0.52)] -translate-y-0.5'
                : 'border-white/12 shadow-[0_8px_20px_rgba(0,0,0,0.32)] opacity-95'
            }`}
          >
            <div className="h-[18px] px-2 bg-white/[0.06] border-b border-white/[0.08] flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#febc2e]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
              <span className="ml-1.5 font-mono-os text-[8px] text-white/55">zsh</span>
            </div>
            <div className="p-2 font-mono-os text-[9px] leading-snug text-white/80">
              <div>
                <span className="text-emerald-400">athrvv@athrvv</span> ~ % ship
              </div>
              <div className="text-white/50 truncate">0 warnings · 0 errors · shipped.</div>
            </div>
          </button>
        </div>

        {/* Interactive Mini-Dock with Hover Magnification */}
        <div className="flex justify-center pt-0.5">
          <div
            onMouseLeave={() => setHoveredDock(null)}
            className="inline-flex items-end gap-1.5 px-2.5 py-1.5 rounded-[10px] bg-white/[0.15] border border-white/[0.22]"
          >
            {MINI_DOCK_APPS.map((d, i) => {
              const dist = hoveredDock === null ? 99 : Math.abs(hoveredDock - i)
              const scale = dist === 0 ? 1.32 : dist === 1 ? 1.14 : 1
              return (
                <button
                  key={d.id}
                  type="button"
                  title={d.label}
                  aria-label={`Highlight ${d.label} in mini dock`}
                  onMouseEnter={() => setHoveredDock(i)}
                  onClick={() => {
                    if (d.id === 'notes' || d.id === 'terminal') setFrontWin(d.id)
                  }}
                  style={{
                    backgroundColor: d.color,
                    transform: `scale(${scale}) translateY(${dist === 0 ? -3 : dist === 1 ? -1 : 0}px)`,
                    transformOrigin: 'bottom center',
                  }}
                  className="h-[18px] w-[18px] rounded-[5px] border border-white/25 shadow-[0_2px_6px_rgba(0,0,0,0.3)] transition-transform duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer"
                />
              )
            })}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

/* Interactive Mini-Stage 3: next side quest (alive dot-grid + sweeping hairline border-beam) */
function DraftingBlueprintStage() {
  const steps = [
    { id: 'idea', label: 'idea', state: 'done' },
    { id: 'proto', label: 'prototype', state: 'active' },
    { id: 'ship', label: 'daily use', state: 'next' },
  ]
  return (
    <div className="relative w-full rounded-[16px] p-[1px] overflow-hidden bg-black/[0.08]">
      {/* Sweeping GPU-only hairline border beam */}
      <div
        aria-hidden="true"
        className="proj-border-beam pointer-events-none absolute -inset-[120%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_295deg,rgba(0,122,255,0.45)_330deg,transparent_360deg)]"
      />
      <div className="relative w-full rounded-[15px] bg-[#fbfbfd] overflow-hidden px-5 py-9 sm:py-11 flex flex-col items-center justify-center text-center gap-4">
        {/* Shimmering dot blueprint */}
        <div
          aria-hidden="true"
          className="proj-dot-shimmer pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(0,0,0,0.1)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)]"
        />

        {/* Drafting corner ticks */}
        <span aria-hidden="true" className="absolute top-3 left-3 text-[#86868b] font-mono-os text-[11px] leading-none">+</span>
        <span aria-hidden="true" className="absolute top-3 right-3 text-[#86868b] font-mono-os text-[11px] leading-none">+</span>
        <span aria-hidden="true" className="absolute bottom-3 left-3 text-[#86868b] font-mono-os text-[11px] leading-none">+</span>
        <span aria-hidden="true" className="absolute bottom-3 right-3 text-[#86868b] font-mono-os text-[11px] leading-none">+</span>

        <div className="relative space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#52525b]">
            <span aria-hidden="true" className="h-[6px] w-[6px] rounded-full bg-amber-500" />
            <span>In progress between JEE prep blocks</span>
          </div>
          <p className="font-mono-os text-[12px] text-[#1d1d1f]">
            next build lands here when it works.
          </p>
        </div>

        <div className="relative flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-[#5c5c63]">
          {steps.map((s, i) => (
            <span key={s.id} className="inline-flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-full border ${
                  s.state === 'done'
                    ? 'border-emerald-600/25 bg-emerald-500/[0.08] text-[#047857]'
                    : s.state === 'active'
                      ? 'border-[#007aff]/30 bg-[#007aff]/[0.08] text-[#0066cc]'
                      : 'border-black/[0.08] bg-white text-[#5c5c63]'
                }`}
              >
                {s.state === 'done' && <Check className="h-2.5 w-2.5" strokeWidth={2.6} aria-hidden="true" />}
                <span>{s.label}</span>
              </span>
              {i < steps.length - 1 && <span aria-hidden="true" className="text-black/20">→</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProjectPreview({ kind }) {
  if (kind === 'study-lab') return <StudyLabInteractiveStage />
  if (kind === 'desktop-os') return <DesktopOSInteractiveStage />
  return <DraftingBlueprintStage />
}

export function ProjectsApp({ activeSlug = null, onSelectSlug, onShowToast }) {
  const chrome = useWindowChrome()
  const items = PROJECTS_ITEMS
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedClone, setCopiedClone] = useState(false)
  const [animateDetail, setAnimateDetail] = useState(true)
  const searchInputRef = useRef(null)
  const linkTimerRef = useRef(null)
  const cloneTimerRef = useRef(null)
  const swipeX = useMotionValue(0)

  const matchedBySlug = useMemo(() => findProjectBySlug(activeSlug), [activeSlug])

  // Unknown #projects/<slug> gracefully clears back to #projects while showing the default item
  useEffect(() => {
    if (activeSlug && !matchedBySlug) {
      onSelectSlug?.(null)
    }
  }, [activeSlug, matchedBySlug, onSelectSlug])

  useEffect(() => {
    return () => {
      if (linkTimerRef.current) clearTimeout(linkTimerRef.current)
      if (cloneTimerRef.current) clearTimeout(cloneTimerRef.current)
    }
  }, [])

  const deferredQuery = useDeferredValue(query)

  const filteredItems = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    return items.filter((p) => {
      const statusOk =
        filter === 'all' ||
        (filter === 'shipped' && p.status === 'shipped') ||
        (filter === 'ongoing' && (p.status === 'active' || p.status === 'building'))
      if (!statusOk) return false
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.stack.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [deferredQuery, filter, items])

  const selectedProject = matchedBySlug ?? filteredItems[0] ?? items[0] ?? null
  const showMobileDetail = Boolean(chrome?.isPhone && matchedBySlug)

  const linkedNoteMatch = useMemo(() => {
    const hash = selectedProject?.noteAction?.hash
    if (!hash || !hash.startsWith('#notes/')) return null
    const slug = hash.slice('#notes/'.length)
    const found = findNoteBySlug(slug)
    if (!found) return null
    const folder = NOTES_FOLDERS.find((f) => f.id === found.folderId)
    return { ...found, folderLabel: folder?.label ?? 'Notes' }
  }, [selectedProject?.noteAction?.hash])

  const selectProject = useCallback(
    (project, fromKeyboard = false) => {
      if (!project) return
      setAnimateDetail(!fromKeyboard)
      onSelectSlug?.(project.slug)
      setCopiedLink(false)
      setCopiedClone(false)
      swipeX.set(0)
    },
    [onSelectSlug, swipeX]
  )

  const handleCopyLink = useCallback(() => {
    if (!selectedProject) return
    const desiredHash = `#projects/${selectedProject.slug}`
    try {
      if (window.location.hash !== desiredHash) {
        window.history.replaceState(null, '', desiredHash)
      }
    } catch {
      // Ignore restricted history environments
    }
    navigator.clipboard?.writeText(window.location.href).catch(() => {})
    setCopiedLink(true)
    onShowToast?.('Link copied')
    if (linkTimerRef.current) clearTimeout(linkTimerRef.current)
    linkTimerRef.current = setTimeout(() => setCopiedLink(false), 1600)
  }, [onShowToast, selectedProject])

  const handleCopyClone = useCallback(() => {
    if (!selectedProject?.cloneCommand) return
    navigator.clipboard?.writeText(selectedProject.cloneCommand).catch(() => {})
    setCopiedClone(true)
    onShowToast?.('Clone command copied')
    if (cloneTimerRef.current) clearTimeout(cloneTimerRef.current)
    cloneTimerRef.current = setTimeout(() => setCopiedClone(false), 1600)
  }, [onShowToast, selectedProject])

  const handleCardSpotlight = useCallback((e) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--px', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--py', `${e.clientY - rect.top}px`)
  }, [])

  const handleListKeyDown = (e) => {
    if (filteredItems.length === 0) return
    const currentIdx = filteredItems.findIndex((p) => p.id === selectedProject?.id)
    if (e.key === 'ArrowDown' || e.key === 'j') {
      e.preventDefault()
      const next = filteredItems[(currentIdx + 1) % filteredItems.length]
      selectProject(next, true)
    } else if (e.key === 'ArrowUp' || e.key === 'k') {
      e.preventDefault()
      const prev = filteredItems[(currentIdx - 1 + filteredItems.length) % filteredItems.length]
      selectProject(prev, true)
    } else if (e.key === 'Enter' && chrome?.isPhone && selectedProject) {
      e.preventDefault()
      selectProject(selectedProject, false)
    } else if (e.key === 'Escape' && query) {
      e.preventDefault()
      setQuery('')
    }
  }

  const handleDetailSwipeEnd = (_, info) => {
    if (info.offset.x > 84 || info.velocity.x > 420) {
      onSelectSlug?.(null)
      swipeX.set(0)
    } else {
      animate(swipeX, 0, { type: 'spring', duration: 0.35, bounce: 0.15, velocity: info.velocity.x })
    }
  }

  const shippedOrActiveCount = items.filter(
    (p) => p.status === 'shipped' || p.status === 'active'
  ).length

  const focusRing =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff]/70 focus-visible:ring-offset-1 focus-visible:ring-offset-white'

  const bentoCardClass =
    'proj-spotlight-card relative overflow-hidden rounded-[15px] bg-white border border-black/[0.075] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_1px_2px_rgba(0,0,0,0.025),0_6px_18px_-10px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] duration-200 hover:border-black/[0.13] hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_6px_rgba(0,0,0,0.035),0_12px_26px_-10px_rgba(0,0,0,0.1)]'

  return (
    <div className="h-full w-full min-w-0 flex overflow-hidden bg-[#fbfbfd] text-[#1d1d1f]">
      {/* Left Master Sidebar (260px desktop, full-width list on mobile) */}
      <aside
        className={`${
          showMobileDetail ? 'hidden' : 'flex'
        } w-full md:w-[260px] shrink-0 flex-col bg-[#f5f5f7] border-r border-black/[0.08] min-h-0 select-none`}
      >
        <div className="px-3.5 pt-3 pb-2.5 border-b border-black/[0.07] space-y-2.5 shrink-0">
          <div className="hidden md:flex items-baseline justify-between gap-2 px-0.5">
            <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">
              Projects
            </h2>
            <span className="text-[11.5px] font-medium text-[#5c5c63] tabular-nums">
              {filteredItems.length} of {items.length}
            </span>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search
              aria-hidden="true"
              className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#5c5c63] pointer-events-none"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && query) {
                  e.stopPropagation()
                  setQuery('')
                } else if (e.key === 'ArrowDown' && filteredItems.length > 0) {
                  e.preventDefault()
                  selectProject(filteredItems[0], true)
                }
              }}
              placeholder="Filter projects…"
              aria-label="Filter projects"
              className="w-full h-[30px] pl-8 pr-7 rounded-[8px] bg-black/[0.055] text-[12.5px] text-[#1d1d1f] placeholder:text-[#5c5c63] focus:outline-none focus:ring-2 focus:ring-[#007aff]/45 focus:bg-white transition-colors duration-150"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  searchInputRef.current?.focus()
                }}
                aria-label="Clear search"
                className="h-5 w-5 rounded-full absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center text-[#5c5c63] hover:text-[#1d1d1f] hover:bg-black/[0.08] cursor-pointer"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Segmented filter control with layoutId spring indicator */}
          <div
            role="tablist"
            aria-label="Filter by status"
            className="relative grid grid-cols-3 p-[2px] rounded-[8px] bg-black/[0.06]"
          >
            {PROJECT_FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(opt.id)}
                  className={`relative z-10 h-[24px] rounded-[6px] text-[11.5px] font-medium tracking-[-0.005em] transition-colors duration-150 cursor-pointer touch-manipulation ${
                    active ? 'text-[#1d1d1f]' : 'text-[#52525b] hover:text-[#1d1d1f]'
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff]/60`}
                >
                  {active && (
                    <motion.span
                      layoutId="projects-filter-pill"
                      transition={PROJECT_PILL_SPRING}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.06)]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Project List with layoutId active highlight */}
        <div
          role="listbox"
          aria-label="Project list"
          tabIndex={0}
          onKeyDown={handleListKeyDown}
          className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1 os-scroll focus:outline-none"
        >
          {filteredItems.length === 0 ? (
            <div className="px-3 py-10 text-center space-y-2.5">
              <p className="text-[12.5px] text-[#5c5c63]">No projects match “{query}”.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setFilter('all')
                }}
                className={`px-3 py-1 rounded-[7px] bg-white border border-black/[0.09] text-[12px] font-medium text-[#1d1d1f] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-[#fafafa] active:scale-[0.97] transition-[background-color,transform] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${focusRing}`}
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredItems.map((project) => {
              const selected = selectedProject?.id === project.id
              return (
                <button
                  key={project.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => selectProject(project, false)}
                  className={`relative w-full text-left px-2.5 py-2.5 rounded-[11px] flex items-start gap-2.5 transition-[background-color,transform] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] cursor-pointer touch-manipulation ${
                    selected ? '' : 'hover:bg-black/[0.045]'
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff]/65`}
                >
                  {selected && (
                    <motion.span
                      layoutId="projects-sidebar-active"
                      transition={animateDetail ? PROJECT_PILL_SPRING : { duration: 0 }}
                      className="absolute inset-0 rounded-[11px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.07),0_0_0_0.5px_rgba(0,0,0,0.09)]"
                    />
                  )}
                  <div className="relative z-10 flex items-start gap-2.5 w-full min-w-0">
                    <ProjectIconBadge iconKey={project.icon} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <span className="text-[13px] font-semibold tracking-[-0.012em] text-[#1d1d1f] truncate">
                          {project.title}
                        </span>
                        <span className="text-[11px] font-medium text-[#5c5c63] tabular-nums shrink-0">
                          {project.year}
                        </span>
                      </div>
                      <p className="text-[12px] leading-[1.35] text-[#52525b] line-clamp-1 mt-0.5">
                        {project.summary}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#5c5c63]">
                        <span
                          aria-hidden="true"
                          className={`h-[5px] w-[5px] rounded-full ${PROJECT_STATUS_DOT[project.status] ?? 'bg-neutral-400'}`}
                        />
                        <span>{project.statusLabel}</span>
                      </div>
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Footer summary */}
        <div className="px-4 py-2 border-t border-black/[0.07] text-[11px] font-medium text-[#5c5c63] shrink-0 flex items-center justify-between tabular-nums">
          <span>
            {items.length} {items.length === 1 ? 'entry' : 'entries'}
          </span>
          <span>{shippedOrActiveCount} live</span>
        </div>
      </aside>

      {/* Right Detail Showcase Stage (#fbfbfd daylight surface + #ffffff Bento cards) */}
      <motion.section
        aria-label={selectedProject ? selectedProject.title : 'Project details'}
        style={chrome?.isPhone ? { x: swipeX } : undefined}
        drag={showMobileDetail ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 0.45 }}
        dragMomentum={false}
        dragDirectionLock
        onDragEnd={chrome?.isPhone ? handleDetailSwipeEnd : undefined}
        className={`${
          chrome?.isPhone && !showMobileDetail ? 'hidden' : 'flex'
        } flex-1 min-w-0 min-h-0 flex-col bg-[#fbfbfd] overflow-hidden touch-pan-y`}
      >
        {/* Sticky Detail Header Bar */}
        <div className="h-[46px] px-4 sm:px-6 bg-white/95 border-b border-black/[0.07] flex items-center justify-between gap-2 shrink-0 select-none">
          <div className="flex items-center gap-1.5 min-w-0">
            {chrome?.isPhone ? (
              <button
                type="button"
                onClick={() => onSelectSlug?.(null)}
                className={`inline-flex items-center gap-0.5 text-[13.5px] font-medium text-[#0066cc] -ml-1 px-1 py-1 rounded-md cursor-pointer ${focusRing}`}
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                <span>Projects</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-[12px] text-[#5c5c63] min-w-0">
                <span>Projects</span>
                <span aria-hidden="true" className="opacity-45">
                  /
                </span>
                <span className="font-medium text-[#1d1d1f] truncate">
                  {selectedProject?.title ?? 'Empty'}
                </span>
              </div>
            )}
          </div>

          {selectedProject && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleCopyLink}
                aria-label={copiedLink ? 'Link copied to clipboard' : 'Copy project link'}
                className={`h-[28px] px-2.5 rounded-[7px] border text-[12px] font-medium inline-flex items-center gap-1.5 transition-[background-color,border-color,color,transform] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer ${focusRing} ${
                  copiedLink
                    ? 'border-emerald-600/30 bg-emerald-500/[0.08] text-[#047857]'
                    : 'border-black/[0.09] bg-[#f5f5f7] text-[#1d1d1f] hover:bg-black/[0.065]'
                }`}
              >
                <CopyCheckMorph copied={copiedLink} idleIcon="link" />
                <span>{copiedLink ? 'Copied' : 'Copy link'}</span>
              </button>
              <span className="sr-only" aria-live="polite">
                {copiedLink ? 'Project link copied to clipboard' : ''}
              </span>
            </div>
          )}
        </div>

        {/* Full-Stage Editorial Bento Showcase */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden os-scroll">
          {!selectedProject ? (
            <div className="h-full flex items-center justify-center p-8 text-[13px] text-[#5c5c63]">
              Select a project to inspect it.
            </div>
          ) : (
            <motion.div
              key={selectedProject.id}
              initial={
                animateDetail
                  ? { opacity: 0, y: 6, filter: 'blur(2px)' }
                  : false
              }
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                duration: animateDetail ? 0.19 : 0,
                ease: chrome?.isPhone ? PROJECT_IOS_SHEET : PROJECT_EASE_OUT,
              }}
              className="max-w-[820px] mx-auto px-4 sm:px-7 py-5 sm:py-6 space-y-4 w-full min-w-0"
            >
              {/* Hero Header Row */}
              <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 min-w-0">
                <div className="flex items-start gap-3.5 min-w-0">
                  <ProjectIconBadge iconKey={selectedProject.icon} size="lg" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#52525b]">
                      <span
                        aria-hidden="true"
                        className={`h-[6px] w-[6px] rounded-full ${PROJECT_STATUS_DOT[selectedProject.status] ?? 'bg-neutral-400'}`}
                      />
                      <span>
                        {selectedProject.statusLabel} · {selectedProject.year} · {selectedProject.category}
                      </span>
                    </div>
                    <h1 className="text-[24px] sm:text-[26px] font-bold tracking-[-0.03em] leading-[1.12] text-[#1d1d1f] mt-0.5 break-words">
                      {selectedProject.title}
                    </h1>
                    <p className="text-[13.5px] leading-[1.4] tracking-[-0.008em] text-[#52525b] mt-0.5">
                      {selectedProject.tagline}
                    </p>
                  </div>
                </div>

                {selectedProject.primaryAction && (
                  <motion.a
                    href={selectedProject.primaryAction.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileTap={{ scale: 0.97, transition: PROJECT_PRESS_SPRING }}
                    className={`group shrink-0 self-start sm:self-center h-[34px] px-3.5 rounded-[9px] bg-[#1d1d1f] hover:bg-[#111113] text-white text-[13px] font-medium tracking-[-0.01em] inline-flex items-center gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_6px_rgba(0,0,0,0.12)] transition-colors duration-150 ${focusRing}`}
                  >
                    <span>{selectedProject.primaryAction.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-white/75 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </motion.a>
                )}
              </header>

              {/* LIVE Interactive Hero Mini-Stage */}
              <ProjectPreview kind={selectedProject.previewKind} />

              {/* Balanced Below-the-Fold Bento Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 w-full min-w-0">
                {/* Bento 1: Story / Why I built it */}
                <div
                  onPointerMove={handleCardSpotlight}
                  className={`${linkedNoteMatch ? 'sm:col-span-7' : 'sm:col-span-12'} p-5 ${bentoCardClass}`}
                >
                  <div aria-hidden="true" className="proj-spotlight-sheen pointer-events-none absolute inset-0" />
                  <h3 className="relative text-[13px] font-semibold tracking-[-0.012em] text-[#1d1d1f]">
                    {selectedProject.status === 'building' ? 'How I pick the next one' : 'Why I built it'}
                  </h3>
                  <p className="relative text-[13.5px] leading-[1.6] text-[#3a3a3c] mt-2">
                    {selectedProject.overview}
                  </p>
                </div>

                {/* Bento 2: Linked Case Study Preview Card (live data from notes.json) */}
                {linkedNoteMatch && (
                  <motion.a
                    href={selectedProject.noteAction.hash}
                    onPointerMove={handleCardSpotlight}
                    whileHover={{ y: -2, transition: PROJECT_PRESS_SPRING }}
                    whileTap={{ scale: 0.985, transition: PROJECT_PRESS_SPRING }}
                    className={`group sm:col-span-5 p-5 flex flex-col justify-between gap-3.5 cursor-pointer touch-manipulation ${bentoCardClass} ${focusRing}`}
                  >
                    <div aria-hidden="true" className="proj-spotlight-sheen pointer-events-none absolute inset-0" />
                    <div className="relative flex items-start justify-between gap-2">
                      <span
                        aria-hidden="true"
                        className="w-9 h-9 rounded-[10px] inline-flex items-center justify-center border border-amber-500/25 bg-gradient-to-b from-amber-50 to-amber-100/90 text-[#92400e] shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_2px_6px_rgba(217,119,6,0.12)]"
                      >
                        <BookOpen className="h-[17px] w-[17px]" strokeWidth={1.9} />
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#636369] transition-[transform,color] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d1d1f]"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="relative min-w-0 space-y-1">
                      <div className="text-[11px] font-medium text-[#5c5c63] truncate">
                        {linkedNoteMatch.folderLabel} · {linkedNoteMatch.note.date}
                      </div>
                      <div className="text-[13.5px] font-semibold tracking-[-0.015em] leading-snug text-[#1d1d1f] line-clamp-2">
                        {linkedNoteMatch.note.title}
                      </div>
                      <p className="text-[12px] leading-[1.4] text-[#52525b] line-clamp-2">
                        {linkedNoteMatch.note.subtitle}
                      </p>
                      <div className="pt-1 text-[12px] font-medium text-[#0066cc]">
                        {selectedProject.noteAction.label} →
                      </div>
                    </div>
                  </motion.a>
                )}

                {/* Bento 3: Architecture & Highlights Grid */}
                <div className="sm:col-span-12 p-4 sm:p-5 rounded-[15px] bg-[#f5f5f7]/80 border border-black/[0.065] space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[12.5px] font-semibold tracking-[-0.012em] text-[#1d1d1f]">
                      How it’s built
                    </h3>
                    <span className="text-[11.5px] text-[#5c5c63] truncate">
                      {selectedProject.stack.join(' · ')}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {selectedProject.specs.map((spec) => {
                      const SpecIcon = PROJECT_SPEC_ICONS[spec.id] ?? Layers
                      return (
                        <div
                          key={spec.id}
                          onPointerMove={handleCardSpotlight}
                          className={`p-3 rounded-[11px] ${bentoCardClass}`}
                        >
                          <div aria-hidden="true" className="proj-spotlight-sheen pointer-events-none absolute inset-0" />
                          <div className="relative flex items-center gap-2 text-[11.5px] font-semibold text-[#1d1d1f]">
                            <SpecIcon className="h-3.5 w-3.5 text-[#52525b] shrink-0" strokeWidth={1.9} aria-hidden="true" />
                            <span className="truncate">{spec.label}</span>
                          </div>
                          <p className="relative text-[12px] leading-[1.42] text-[#52525b] mt-1 break-words">
                            {spec.value}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Bento 4: Sleek 1-click git clone command bar (when present) */}
                {selectedProject.cloneCommand && (
                  <div className="sm:col-span-12 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[12px] bg-white border border-black/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_1px_2px_rgba(0,0,0,0.03)] min-w-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-6 w-6 rounded-[6px] bg-[#1d1d1f] text-white inline-flex items-center justify-center shrink-0"
                      >
                        <Terminal className="h-3 w-3" strokeWidth={2.2} />
                      </span>
                      <code className="font-mono-os text-[12px] text-[#1d1d1f] truncate min-w-0">
                        {selectedProject.cloneCommand}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyClone}
                      aria-label={copiedClone ? 'Clone command copied' : 'Copy clone command'}
                      className={`shrink-0 h-[28px] px-2.5 rounded-[7px] border text-[12px] font-medium inline-flex items-center gap-1.5 transition-[background-color,color,border-color,transform] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer ${focusRing} ${
                        copiedClone
                          ? 'border-emerald-600/30 bg-emerald-500/[0.09] text-[#047857]'
                          : 'border-black/[0.09] bg-[#f5f5f7] text-[#1d1d1f] hover:bg-black/[0.065]'
                      }`}
                    >
                      <CopyCheckMorph copied={copiedClone} idleIcon="copy" />
                      <span>{copiedClone ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </motion.section>
    </div>
  )
}
