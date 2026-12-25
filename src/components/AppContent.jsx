import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Search,
  LayoutGrid,
  Monitor,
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
import { useWindowChrome } from './MacWindow'
import BrandWordmark from './BrandWordmark'
import {
  FinderIcon,
  SafariIcon,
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
  FINDER_RESUME_TOAST,
  ABOUT_SPECS,
  ABOUT_COPYRIGHT,
  APP_ABOUT,
  SAFARI_LEDE,
  SAFARI_URL_LABEL,
  SAFARI_BOOKMARKS,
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
  github:
    'bg-[radial-gradient(circle_at_85%_15%,rgba(100,116,139,0.2),transparent_62%)] dark:bg-[radial-gradient(circle_at_85%_15%,rgba(148,163,184,0.22),transparent_62%)]',
  linkedin:
    'bg-[radial-gradient(circle_at_85%_15%,rgba(10,102,194,0.2),transparent_62%)] dark:bg-[radial-gradient(circle_at_85%_15%,rgba(56,152,255,0.24),transparent_62%)]',
  x:
    'bg-[radial-gradient(circle_at_85%_15%,rgba(24,24,27,0.12),transparent_62%)] dark:bg-[radial-gradient(circle_at_85%_15%,rgba(244,244,245,0.16),transparent_62%)]',
  instagram:
    'bg-[radial-gradient(circle_at_85%_15%,rgba(225,48,108,0.18),rgba(247,119,55,0.08)_42%,transparent_72%)] dark:bg-[radial-gradient(circle_at_85%_15%,rgba(225,48,108,0.24),rgba(247,119,55,0.12)_42%,transparent_72%)]',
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
    'group relative overflow-hidden rounded-[18px] border border-black/[0.075] dark:border-white/[0.08] bg-white dark:bg-[#141417] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.03),0_8px_24px_-12px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.06)] transition-[border-color,box-shadow,background-color] duration-200 hover:border-black/[0.13] dark:hover:border-white/[0.15] hover:bg-white dark:hover:bg-[#18181c] hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_6px_rgba(0,0,0,0.04),0_14px_30px_-12px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_0_0_1px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f5f7] dark:focus-visible:ring-[#3898ff]/80 dark:focus-visible:ring-offset-[#0b0b0d] touch-manipulation'

  const cursorSpotlightClass =
    'pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(280px_circle_at_var(--mx,50%)_var(--my,50%),rgba(0,0,0,0.028),transparent_65%)] dark:bg-[radial-gradient(280px_circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.055),transparent_65%)]'

  const keycapClass =
    'inline-flex items-center justify-center rounded-[5px] border border-black/[0.12] border-b-black/[0.22] dark:border-white/[0.14] dark:border-b-white/[0.26] bg-gradient-to-b from-white to-[#f1f1f4] dark:from-white/[0.11] dark:to-white/[0.05] font-mono-os text-[10px] font-medium leading-none text-[#4b4b52] dark:text-neutral-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_1px_1px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.5)]'

  const focusBtnClass =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007aff]/70 dark:focus-visible:ring-[#3898ff]/80 touch-manipulation'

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
      className="h-full w-full min-w-0 flex flex-col overflow-hidden bg-[#f5f5f7] dark:bg-[#0b0b0d] text-[#1d1d1f] dark:text-[#f5f5f7]"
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
              className={`h-7 w-7 rounded-md flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-black/6 dark:hover:bg-white/10 cursor-pointer ${focusBtnClass}`}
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
            className={`h-[26px] px-2 rounded-[7px] flex items-center gap-1.5 border border-black/[0.09] dark:border-white/[0.12] bg-black/[0.03] dark:bg-white/[0.055] hover:bg-black/[0.065] dark:hover:bg-white/[0.1] text-[11.5px] opacity-85 hover:opacity-100 transition-colors cursor-pointer ${focusBtnClass}`}
          >
            <Search className="h-3 w-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <kbd className={`hidden sm:inline-flex h-[16px] px-1 ${keycapClass}`}>⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            aria-label="Reload"
            title="Reload"
            className={`h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 opacity-70 hover:opacity-100 cursor-pointer ${focusBtnClass}`}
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
            className={`h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 opacity-70 hover:opacity-100 cursor-pointer ${focusBtnClass}`}
          >
            {copiedUrl ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <Share className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={handleCopyUrl}
            aria-label="New tab"
            title="New Tab"
            className={`hidden sm:flex h-7 w-7 rounded-md items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 opacity-70 hover:opacity-100 cursor-pointer ${focusBtnClass}`}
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
            className={`flex-1 min-w-[92px] h-[22px] px-2.5 rounded-[6px] flex items-center justify-center gap-1.5 text-[11.5px] font-medium font-sans tracking-[-0.01em] opacity-75 hover:opacity-100 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors shrink-0 ${focusBtnClass}`}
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
      <div className="relative flex-1 min-h-0 overflow-y-auto overflow-x-hidden os-scroll bg-[radial-gradient(ellipse_70%_45%_at_50%_-10%,rgba(255,255,255,0.8),transparent_65%)] dark:bg-[radial-gradient(ellipse_65%_42%_at_50%_-12%,rgba(255,255,255,0.04),transparent_65%)]">
        <div className="max-w-[820px] mx-auto px-4 sm:px-8 py-5 sm:py-6 space-y-4 sm:space-y-5 w-full min-w-0">
          {/* Editorial Heading */}
          <header className="flex items-baseline justify-between gap-4 min-w-0">
            <div className="min-w-0">
              <h2 className="text-[28px] sm:text-[31px] font-bold tracking-[-0.032em] leading-[1.06] text-[#1d1d1f] dark:text-[#f5f5f7] antialiased [text-wrap:balance]">
                Profiles
              </h2>
              <p className="font-editorial text-[19px] sm:text-[21px] leading-[1.3] mt-0.5 text-[#525252] dark:text-neutral-400">
                {SAFARI_LEDE}
              </p>
            </div>
            <div className="hidden sm:inline-flex items-center gap-1.5 font-sans text-[11.5px] font-medium tracking-[-0.005em] antialiased text-[#525252] dark:text-neutral-400 shrink-0 select-none">
              <kbd className={`h-[19px] px-1.5 ${keycapClass}`}>1–4</kbd>
              <span>open</span>
              <span className="text-[#5c5c63]/60 dark:text-neutral-500 mx-0.5" aria-hidden="true">·</span>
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
                  <div className="font-wordmark text-[28px] tracking-[-0.045em] leading-none text-[#1d1d1f] dark:text-white">
                    {SITE_PROFILE.brand}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-black/[0.08] dark:border-white/[0.09] bg-black/[0.03] dark:bg-white/[0.045] font-sans text-[11.5px] font-medium tracking-[-0.005em] antialiased text-[#2c2c2e] dark:text-neutral-200 shrink-0 whitespace-nowrap">
                    <span
                      aria-hidden="true"
                      className="h-[6px] w-[6px] rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]"
                    />
                    <span>Currently: JEE mode</span>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <p className="font-sans text-[14px] font-medium leading-[1.4] tracking-[-0.014em] antialiased text-[#1d1d1f] dark:text-[#f4f4f5]">
                    {SITE_PROFILE.tagline}
                  </p>
                  <p className="font-sans text-[13px] leading-[1.52] tracking-[-0.006em] antialiased text-[#52525b] dark:text-[#a1a1aa] max-w-[46ch]">
                    {SITE_PROFILE.bio}
                  </p>
                </div>
              </div>

              <div className="relative pt-3 border-t border-black/[0.065] dark:border-white/[0.085] flex flex-wrap items-center justify-between gap-2.5 min-w-0">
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
                      ? 'border-emerald-600/30 dark:border-emerald-400/35 bg-emerald-500/[0.1] dark:bg-emerald-400/[0.14] text-[#047857] dark:text-emerald-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-none'
                      : 'border-black/[0.09] dark:border-white/[0.12] bg-black/[0.035] dark:bg-white/[0.06] text-[#1d1d1f] dark:text-[#f5f5f7] shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1px_2px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.3)] hover:bg-black/[0.06] dark:hover:bg-white/[0.11] hover:border-black/[0.15] dark:hover:border-white/[0.2]'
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
                        <Copy className="h-3.5 w-3.5 shrink-0 text-[#5c5c63] dark:text-neutral-400" strokeWidth={1.9} aria-hidden="true" />
                        <span className="truncate">{SITE_PROFILE.email}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
                <span className="sr-only" aria-live="polite">
                  {copiedEmail ? 'Email address copied to clipboard' : ''}
                </span>
                <span className="font-sans text-[12px] font-medium tracking-[-0.01em] antialiased text-[#5c5c63] dark:text-neutral-400 shrink-0">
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
                      className="h-[15px] w-[15px] text-[#636369] dark:text-[#9a9aa3] transition-[transform,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d1d1f] dark:group-hover:text-white"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <div className="relative min-w-0">
                  <div className="font-sans text-[15px] font-semibold tracking-[-0.015em] leading-tight text-[#1d1d1f] dark:text-[#f5f5f7] antialiased truncate">
                    {primaryProfile.name}
                  </div>
                  <div className="font-sans text-[12.5px] font-normal tracking-[-0.01em] antialiased text-[#5c5c63] dark:text-neutral-400 truncate mt-0.5">
                    {primaryProfile.subtitle}
                  </div>
                  <p className="font-sans text-[13px] leading-[1.45] tracking-[-0.005em] antialiased text-[#424245] dark:text-neutral-300 mt-2.5">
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
                      className="h-[15px] w-[15px] text-[#636369] dark:text-[#9a9aa3] transition-[transform,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d1d1f] dark:group-hover:text-white"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <div className="relative min-w-0">
                  <div className="font-sans text-[15px] font-semibold tracking-[-0.015em] leading-tight text-[#1d1d1f] dark:text-[#f5f5f7] antialiased truncate">
                    {site.name}
                  </div>
                  <div className="font-sans text-[12.5px] font-normal tracking-[-0.01em] antialiased text-[#5c5c63] dark:text-neutral-400 truncate mt-0.5">
                    {site.subtitle}
                  </div>
                  <p className="font-sans text-[13px] leading-[1.45] tracking-[-0.005em] antialiased text-[#424245] dark:text-neutral-300 mt-2.5">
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
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_6%_50%,rgba(217,119,6,0.13),transparent_48%)] dark:bg-[radial-gradient(circle_at_6%_50%,rgba(251,191,36,0.13),transparent_48%)]"
                />
                <div
                  aria-hidden="true"
                  className="relative w-[42px] h-[42px] rounded-[11px] shrink-0 flex items-center justify-center border border-amber-500/25 dark:border-amber-400/25 bg-gradient-to-b from-amber-50 to-amber-100/90 dark:from-amber-400/22 dark:to-amber-600/12 text-[#92400e] dark:text-amber-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_2px_6px_rgba(217,119,6,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_8px_rgba(0,0,0,0.3)] transition-transform duration-200 ease-out group-hover:scale-[1.04]"
                >
                  <BookOpen className="h-[19px] w-[19px]" strokeWidth={1.85} />
                </div>
                <div className="relative min-w-0 flex-1">
                  <div className="font-sans text-[11.5px] font-medium tracking-[-0.005em] antialiased text-[#5c5c63] dark:text-neutral-400 truncate">
                    Reading List · {readingListMatch.note.date}
                  </div>
                  <div className="font-sans text-[14.5px] font-semibold tracking-[-0.015em] leading-snug text-[#1d1d1f] dark:text-[#f5f5f7] antialiased truncate mt-0.5">
                    {readingListMatch.note.title}
                  </div>
                  <div className="font-sans text-[12.5px] leading-[1.4] tracking-[-0.005em] antialiased text-[#424245] dark:text-neutral-300 truncate mt-0.5">
                    {readingListMatch.note.subtitle}
                  </div>
                </div>
                <ArrowUpRight
                  className="relative h-[15px] w-[15px] shrink-0 text-[#636369] dark:text-[#9a9aa3] transition-[transform,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d1d1f] dark:group-hover:text-white"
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

const ALL_APPS = ['finder', 'safari', 'terminal', 'notes', 'music', 'reminders', 'mail', 'trash', 'settings', 'about']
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
      onToggleWallpaper()
      entry = {
        type: 'output',
        text: `Wallpaper switched to ${wallpaperMode === 'night' ? 'Day' : 'Night'}.`,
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
                  <span className="text-[#ffd60a]">Theme:</span> {appearance === 'dark' ? 'Dark' : 'Light'} ({wallpaperMode === 'night' ? 'Night' : 'Day'})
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
            <div className="grid grid-cols-2 gap-3 max-w-sm">
              {WALLPAPERS.map((wp) => {
                const selected = wallpaperMode === wp.id
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => !selected && onToggleWallpaper()}
                    style={{ background: 'var(--win-card)', color: 'var(--win-fg)' }}
                    className={`rounded-xl overflow-hidden text-left cursor-pointer ${
                      selected
                        ? 'shadow-[0_0_0_2px_#007aff]'
                        : 'shadow-[0_0_0_0.5px_var(--win-sep)]'
                    }`}
                  >
                    <img src={wp.src} alt={wp.label} loading="lazy" decoding="async" className="h-24 w-full object-cover" />
                    <div className="p-2.5 text-[12.5px] font-semibold">{wp.label}</div>
                  </button>
                )
              })}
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
