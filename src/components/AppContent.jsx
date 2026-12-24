import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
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
  SquarePen,
  Share,
  CheckCircle2,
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
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      openItem(item)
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

export function SafariApp({ onShowToast }) {
  const chrome = useWindowChrome()
  const [refreshTick, setRefreshTick] = useState(0)
  const [copiedUrl, setCopiedUrl] = useState(false)
  const copyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(SITE_PROFILE.domainUrl).catch(() => {})
    setCopiedUrl(true)
    onShowToast?.(`Copied ${SAFARI_URL_LABEL}`)
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => setCopiedUrl(false), 1600)
  }

  return (
    <div
      className="h-full flex flex-col"
      style={{ background: 'var(--win-bg)', color: 'var(--win-fg)' }}
    >
      {/* Unified 44px macOS Safari Toolbar */}
      <div
        onPointerDown={chrome?.onDragStart}
        onDoubleClick={chrome?.onDoubleClick}
        style={{ background: 'var(--win-bar)' }}
        className={`os-win-topbar os-hairline-b h-[44px] px-4 flex items-center gap-2.5 shrink-0 select-none ${
          chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex items-center gap-2.5 shrink-0">
          {chrome?.trafficLights}
          <div
            className="flex items-center gap-0.5"
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Sidebar"
              title="Bookmarks"
              className="h-7 w-7 rounded-md flex items-center justify-center opacity-55 hover:opacity-100 hover:bg-black/6 dark:hover:bg-white/10 cursor-pointer"
            >
              <PanelLeft className="h-[15px] w-[15px]" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              disabled
              aria-label="Back"
              className="h-7 w-6 rounded-md flex items-center justify-center opacity-28 cursor-default"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              disabled
              aria-label="Forward"
              className="h-7 w-6 rounded-md flex items-center justify-center opacity-25 cursor-default"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Wide centered search/URL pill */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex-1 max-w-[520px] mx-auto h-[26px] px-3 rounded-[8px] flex items-center justify-center gap-1.5 text-[12px] shadow-[0_0_0_0.5px_var(--win-sep)]"
          style={{ background: 'var(--fill)', color: 'var(--win-sec)' }}
        >
          <Lock className="h-3 w-3 opacity-55 shrink-0" />
          <span className="truncate font-medium">{SAFARI_URL_LABEL}</span>
        </div>

        <div
          className="flex items-center gap-0.5 shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            aria-label="Reload"
            title="Reload"
            className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 opacity-65 hover:opacity-100 cursor-pointer"
          >
            <RotateCw
              className={`h-3.5 w-3.5 transition-transform duration-300 ${
                refreshTick % 2 === 1 ? 'rotate-180' : ''
              }`}
            />
          </button>
          <button
            type="button"
            onClick={handleCopyUrl}
            aria-label="Share link"
            title={copiedUrl ? `Copied ${SAFARI_URL_LABEL}` : 'Copy link'}
            className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 opacity-65 hover:opacity-100 cursor-pointer"
          >
            {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleCopyUrl}
            aria-label="New tab"
            title="New Tab"
            className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 opacity-65 hover:opacity-100 cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Authentic 30px Safari Tab Bar directly beneath toolbar */}
      <div
        className="os-hairline-b h-[30px] px-2 flex items-center gap-1 shrink-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none"
        style={{ background: 'var(--win-bar)' }}
      >
        <div
          className="flex-1 min-w-[116px] h-[22px] px-2.5 rounded-[6px] flex items-center justify-center gap-1.5 text-[11.5px] font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_0.5px_var(--win-sep)] shrink-0"
          style={{ background: 'var(--win-bg)', color: 'var(--win-fg)' }}
        >
          <Star className="h-3 w-3 opacity-70 shrink-0" strokeWidth={2} />
          <span className="truncate">Start Page</span>
        </div>

        {SAFARI_BOOKMARKS.map((site) => (
          <a
            key={`tab-${site.id}`}
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[92px] h-[22px] px-2.5 rounded-[6px] flex items-center justify-center gap-1.5 text-[11.5px] font-medium opacity-70 hover:opacity-100 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors shrink-0"
            style={{ color: 'var(--win-fg)' }}
          >
            <span className="w-[14px] h-[14px] shrink-0 flex items-center justify-center">
              <SocialBrandIcon id={site.id} className="w-full h-full" />
            </span>
            <span className="truncate">{site.name}</span>
          </a>
        ))}
      </div>

      {/* Start Page Content (Pure #ffffff Light / #1e1e22 Dark) */}
      <div className="flex-1 overflow-auto px-7 sm:px-10 py-8 os-scroll">
        <div className="max-w-[760px] mx-auto space-y-7">
          <div>
            <h2 className="text-[24px] font-bold tracking-tight leading-tight">Profiles</h2>
            <p className="font-editorial text-[20px] mt-0.5 leading-snug" style={{ color: 'var(--win-sec)' }}>
              {SAFARI_LEDE}
            </p>
          </div>

          {/* Favourites — clean left-aligned 64×64px official brand squircles */}
          <section className="space-y-3">
            <h3 className="text-[15px] font-bold tracking-tight">Favourites</h3>
            <div className="flex flex-wrap items-start gap-6">
              {SAFARI_BOOKMARKS.map((site) => (
                <a
                  key={site.id}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-[72px] flex flex-col items-center text-center transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-[64px] h-[64px]">
                    <SocialBrandIcon id={site.id} className="w-full h-full" />
                  </div>
                  <span className="mt-2 text-[12px] font-medium leading-tight truncate max-w-full">
                    {site.name}
                  </span>
                </a>
              ))}
            </div>
          </section>

          {/* Where to find me — sleek stacked rounded list cards */}
          <section className="space-y-2.5">
            <h3 className="text-[15px] font-bold tracking-tight">Where to find me</h3>
            <div className="space-y-2">
              {SAFARI_BOOKMARKS.map((site) => (
                <a
                  key={`card-${site.id}`}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ background: 'var(--win-card)' }}
                  className="group w-full px-3.5 py-2.5 rounded-[12px] shadow-[0_0_0_0.5px_var(--win-sep)] hover:shadow-[0_4px_14px_rgba(0,0,0,0.08),0_0_0_0.5px_var(--win-sep)] hover:-translate-y-[1px] transition-all flex items-center gap-3.5 cursor-pointer"
                >
                  <div className="w-[40px] h-[40px] shrink-0">
                    <SocialBrandIcon id={site.id} className="w-full h-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-semibold leading-tight flex items-center gap-1">
                      <span>{site.name}</span>
                      <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-55 transition-opacity" />
                    </div>
                    <div className="text-[12px] truncate mt-0.5" style={{ color: 'var(--win-sec)' }}>
                      {site.description}
                    </div>
                  </div>
                  <span
                    className="hidden sm:inline text-[11.5px] font-medium shrink-0"
                    style={{ color: 'var(--win-sec)' }}
                  >
                    {site.subtitle}
                  </span>
                </a>
              ))}
            </div>
          </section>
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
          `  whoami         About ${SITE_PROFILE.fullName}`,
          '  neofetch       System info & ASCII badge',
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
    <div className="h-full flex flex-col font-mono-os text-[12.5px] leading-[1.6] text-[#f2f2f7]">
      <div className="flex-1 overflow-auto px-[14px] pt-[10px] pb-[18px] space-y-1.5 os-scroll">
        <div className="text-[#d1d1d6]">{loginLine}</div>
        {TERMINAL_INTRO_COMMENTS.map((line, i) => (
          <div key={`intro-${i}`} className="text-[#8e8e93]">
            {line}
          </div>
        ))}

        <div className="pt-2" />

        {history.map((entry, idx) => {
          if (entry.type === 'cmd-static' || entry.type === 'cmd') {
            return (
              <div key={idx} className={entry.type === 'cmd' ? 'pt-1' : ''}>
                <span className="text-[#30d158]">{TERMINAL_CONFIG.user}@{TERMINAL_CONFIG.host}</span>
                <span className="text-[#f2f2f7]"> ~ % {entry.text}</span>
              </div>
            )
          }
          if (entry.type === 'comment') {
            return (
              <div key={idx} className="text-[#8e8e93]">
                {entry.text}
              </div>
            )
          }
          if (entry.type === 'skills-list') {
            return (
              <div
                key={idx}
                className="grid gap-x-4 gap-y-1 py-1"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))' }}
              >
                {TERMINAL_SKILLS.map((skill) => (
                  <button
                    key={skill.id ?? skill.name}
                    type="button"
                    onClick={() => inspectSkill(skill)}
                    className="text-left text-[#64d2ff] hover:underline underline-offset-2 cursor-pointer truncate"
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
              <div key={idx} className="py-1.5 flex flex-col sm:flex-row gap-4 text-[12px] leading-[1.45]">
                <pre className="text-[#64d2ff] font-mono-os shrink-0 select-none">{`   ___   ___  
  / _ | / _ \\ 
 / __ |/ // / 
/_/ |_|\\___/  
  ${SITE_PROFILE.brand}-os`}</pre>
                <div className="space-y-0.5">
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
              </div>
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
          <span className="text-[#30d158] shrink-0">{TERMINAL_CONFIG.user}@{TERMINAL_CONFIG.host}</span>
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

      <div className="px-[14px] py-[8px] border-t border-[#3a3a3c] bg-[#242426]/85 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#aeaeb2] font-sans shrink-0">
        <span>{TERMINAL_CONFIG.footerCaption}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyClone}
            className="px-2.5 py-1 rounded-[6px] bg-[#3a3a3c] hover:bg-[#48484a] text-[#f2f2f7] text-[11.5px] font-medium transition-colors cursor-pointer"
          >
            {copiedClone ? '✓ Copied clone command' : 'Copy the clone command'}
          </button>
          <a
            href={SITE_PROFILE.githubRepo}
            target="_blank"
            rel="noreferrer"
            className="px-2.5 py-1 rounded-[6px] bg-[#3a3a3c] hover:bg-[#48484a] text-[#f2f2f7] text-[11.5px] font-medium inline-flex items-center gap-1 transition-colors"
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

function renderInlineCode(text) {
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
    return part
  })
}

function NoteEssayBody({ body, largeType }) {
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

  const bodySize = largeType ? 'text-[16px]' : 'text-[14.5px]'

  return (
    <div className="space-y-4">
      {blocks.map((block, idx) => {
        if (block.type === 'section-numbered') {
          return (
            <div key={idx} className="mt-8 mb-2 first:mt-0">
              <div className="text-[11.5px] font-mono tracking-[0.08em] text-[#86868b] uppercase mb-1">
                {block.num}
              </div>
              <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[#1d1d1f] leading-[1.3]">
                {renderInlineCode(block.title)}
              </h3>
            </div>
          )
        }
        if (block.type === 'h2') {
          return (
            <h3
              key={idx}
              className="text-[19px] font-semibold tracking-[-0.015em] text-[#1d1d1f] mt-7 mb-2.5 leading-[1.3]"
            >
              {renderInlineCode(block.title)}
            </h3>
          )
        }
        if (block.type === 'h3') {
          return (
            <h4
              key={idx}
              className="text-[15.5px] font-semibold text-[#1d1d1f] mt-5 mb-1.5 leading-[1.35]"
            >
              {renderInlineCode(block.title)}
            </h4>
          )
        }
        if (block.type === 'ul') {
          return (
            <ul
              key={idx}
              className={`space-y-1.5 my-3 pl-4 list-disc text-[#2c2c2e] leading-[1.68] ${bodySize}`}
            >
              {block.items.map((item, liIdx) => (
                <li key={liIdx}>{renderInlineCode(item)}</li>
              ))}
            </ul>
          )
        }
        return (
          <p key={idx} className={`text-[#2c2c2e] leading-[1.7] ${bodySize}`}>
            {renderInlineCode(block.text)}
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

export function NotesApp({ initialNoteId }) {
  const chrome = useWindowChrome()
  const [folders, setFolders] = useState(NOTES_FOLDERS)
  const [folderId, setFolderId] = useState(() => {
    const saved = readStoredJson('athrvv-notes-folder-id', null)
    if (saved && NOTES_FOLDERS.some((f) => f.id === saved)) return saved
    return NOTES_FOLDERS[0]?.id ?? ''
  })
  const [noteId, setNoteId] = useState(() => {
    if (initialNoteId) return initialNoteId
    const saved = readStoredJson('athrvv-notes-note-id', null)
    if (saved && NOTES_FOLDERS.some((f) => f.notes.some((n) => n.id === saved))) return saved
    return NOTES_FOLDERS[0]?.notes[0]?.id ?? ''
  })
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [largeType, setLargeType] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [copiedNote, setCopiedNote] = useState(false)
  const [mobileView, setMobileView] = useState('reader')
  const searchInputRef = useRef(null)
  const noteCopyTimerRef = useRef(null)

  useEffect(() => {
    if (folderId) writeStoredJson('athrvv-notes-folder-id', folderId)
  }, [folderId])

  useEffect(() => {
    if (noteId) writeStoredJson('athrvv-notes-note-id', noteId)
  }, [noteId])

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

  const activeNote =
    activeFolder.notes.find((n) => n.id === noteId) ?? visibleNotes[0] ?? activeFolder.notes[0] ?? null

  const updateBody = (value) => {
    if (!activeNote) return
    setFolders((prev) =>
      prev.map((f) =>
        f.id === activeFolder.id
          ? {
              ...f,
              notes: f.notes.map((n) =>
                n.id === activeNote.id ? { ...n, body: value, date: 'Edited' } : n
              ),
            }
          : f
      )
    )
  }

  const handleCompose = () => {
    const id = `note-${Date.now()}`
    const fresh = {
      id,
      title: 'Untitled Note',
      date: 'Just now',
      pinned: false,
      subtitle: 'Start writing…',
      body: '',
    }
    setFolders((prev) =>
      prev.map((f) => (f.id === activeFolder.id ? { ...f, notes: [fresh, ...f.notes] } : f))
    )
    setNoteId(id)
    setIsEditing(true)
    setMobileView('reader')
  }

  const handleInsertCheck = () => {
    if (!activeNote) return
    updateBody(`${activeNote.body}${activeNote.body.endsWith('\n') ? '' : '\n'}- `)
    setIsEditing(true)
  }

  const handleShare = () => {
    if (!activeNote) return
    navigator.clipboard?.writeText(`${activeNote.title}\n\n${activeNote.body}`).catch(() => {})
    setCopiedNote(true)
    if (noteCopyTimerRef.current) clearTimeout(noteCopyTimerRef.current)
    noteCopyTimerRef.current = setTimeout(() => setCopiedNote(false), 1600)
  }

  return (
    <div
      className="notes-shell"
      data-mobile-view={mobileView}
      style={{ color: 'var(--win-fg)' }}
    >
      {/* Col 1: Full-height frosted sidebar */}
      <aside className="notes-folders os-finder-sidebar os-hairline-r flex flex-col overflow-hidden select-none">
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          className={`h-[52px] px-[20px] flex items-center shrink-0 ${
            chrome?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          {chrome?.trafficLights}
        </div>
        <div className="px-2.5 pb-3 flex-1 overflow-auto os-scroll space-y-1">
          <div
            className="px-2 pb-1 text-[11px] font-semibold"
            style={{ color: 'var(--sbar-muted)' }}
          >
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
                  setIsEditing(false)
                  setQuery('')
                }}
                style={{
                  background: active ? 'var(--notes-folder-sel)' : undefined,
                  color: 'var(--sbar-fg)',
                }}
                className="w-full px-2.5 py-[6px] rounded-[7px] flex items-center justify-between text-[12.5px] font-medium hover:bg-black/[0.04] cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Folder
                    className="h-[15px] w-[15px] shrink-0 text-[#f5b400] fill-[#f5b400]/28"
                    strokeWidth={1.8}
                  />
                  <span className="truncate">{folder.label}</span>
                </span>
                <span className="text-[11px] opacity-60 tabular-nums">{folder.notes.length}</span>
              </button>
            )
          })}
        </div>
      </aside>

      {/* Col 2: Notes List with Instrument Serif lede & Search */}
      <aside
        className="notes-list-col os-hairline-r flex flex-col overflow-hidden"
        style={{ background: 'var(--notes-list-bg)', color: 'var(--win-fg)' }}
      >
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          className={`os-win-topbar h-[52px] px-4 flex items-center justify-between border-b border-black/[0.08] shrink-0 select-none ${
            chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <span className="text-[14px] font-semibold tracking-tight">{activeFolder.label}</span>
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
            className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 opacity-65 hover:opacity-100 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Instrument Serif italic lede inside middle column */}
        <div className="px-4 pt-3 pb-2 shrink-0">
          <p className="font-editorial text-[17.5px] leading-snug" style={{ color: 'var(--win-sec)' }}>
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
              className="w-full h-7 px-2.5 rounded-lg text-[12px] bg-black/[0.06] dark:bg-white/10 focus:outline-none"
            />
          </div>
        </div>

        <div className="px-2 pb-3 overflow-auto os-scroll flex-1">
          {visibleNotes.length === 0 && (
            <div className="px-3 py-6 text-center text-[12px]" style={{ color: 'var(--win-sec)' }}>
              No matching notes
            </div>
          )}
          {visibleNotes.some((n) => n.pinned) && (
            <div className="px-2.5 pt-1 pb-1 text-[12px] font-bold text-[#1d1d1f]">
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
                      setIsEditing(false)
                      setMobileView('reader')
                    }}
                    style={{
                      background: active ? 'var(--notes-sel)' : undefined,
                      color: 'var(--win-fg)',
                    }}
                    className={`w-full text-left rounded-[8px] px-3 py-2 transition-colors hover:bg-black/[0.04] cursor-pointer ${
                      active ? '' : 'border-b border-black/[0.06] rounded-b-none'
                    }`}
                  >
                    <div className="text-[12.5px] font-semibold truncate">{n.title}</div>
                    <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--win-sec)' }}>
                      {n.date} · {n.subtitle}
                    </div>
                  </button>
                )
              })}
          </div>
          {visibleNotes.some((n) => !n.pinned) && (
            <div className="px-2.5 pt-3 pb-1 text-[12px] font-bold text-[#1d1d1f]">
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
                      setIsEditing(false)
                      setMobileView('reader')
                    }}
                    style={{
                      background: active ? 'var(--notes-sel)' : undefined,
                      color: 'var(--win-fg)',
                    }}
                    className={`w-full text-left rounded-[8px] px-3 py-2 transition-colors hover:bg-black/[0.04] cursor-pointer ${
                      active ? '' : 'border-b border-black/[0.06] rounded-b-none'
                    }`}
                  >
                    <div className="text-[12.5px] font-semibold truncate">{n.title}</div>
                    <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--win-sec)' }}>
                      {n.date} · {n.subtitle}
                    </div>
                  </button>
                )
              })}
          </div>
        </div>
      </aside>

      {/* Col 3: Editorial Reader with toolbar icons & centered metadata */}
      <div
        className="notes-reader-col flex flex-col min-w-0 overflow-hidden"
        style={{ background: 'var(--win-bg)', color: 'var(--win-fg)' }}
      >
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          className={`os-win-topbar h-[52px] px-4 border-b border-black/[0.08] flex items-center justify-between shrink-0 select-none ${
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

          {/* Top-right macOS Notes toolbar icons */}
          <div
            className="flex items-center gap-1"
            style={{ color: 'var(--win-sec)' }}
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            {isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="h-7 px-2 rounded-md text-[12px] font-semibold text-[#007aff] hover:bg-[#007aff]/10 cursor-pointer"
              >
                Done
              </button>
            )}
            <button
              type="button"
              onClick={() => setLargeType((v) => !v)}
              title="Toggle text style"
              aria-label="Toggle text style"
              className={`h-7 px-1.5 rounded-md flex items-center justify-center text-[12.5px] font-semibold tracking-tight hover:bg-black/[0.06] cursor-pointer ${
                largeType ? 'text-[#d97706] bg-[#d97706]/10' : ''
              }`}
            >
              Aa
            </button>
            <button
              type="button"
              onClick={handleInsertCheck}
              title="Add checklist item"
              aria-label="Add checklist item"
              className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/[0.06] cursor-pointer"
            >
              <CheckCircle2 className="h-[16px] w-[16px]" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={handleShare}
              title={copiedNote ? 'Copied!' : 'Copy note'}
              aria-label="Copy note"
              className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 cursor-pointer"
            >
              {copiedNote ? <Check className="h-4 w-4 text-emerald-500" /> : <Share className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleCompose}
              title="New note"
              aria-label="New note"
              className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 cursor-pointer"
            >
              <SquarePen className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 sm:px-11 pt-8 pb-10 os-scroll">
          {!activeNote ? (
            <div className="h-full flex items-center justify-center text-[13px] opacity-55">
              Select or create a note to start reading.
            </div>
          ) : (
          <div className="max-w-[680px] mx-auto w-full min-w-0">
            {/* Centered muted metadata */}
            <div
              className="text-center text-[11.5px] font-medium tracking-wide mb-5 truncate"
              style={{ color: 'var(--win-sec)' }}
            >
              {activeNote.date} · {activeFolder.label}
            </div>

            {/* Left-aligned editorial heading & italic lead */}
            <h2 className="text-[27px] font-bold tracking-tight leading-[1.2] text-left break-words">
              {activeNote.title}
            </h2>
            <p
              className="font-editorial text-[21px] mt-1.5 mb-5 leading-snug text-left break-words"
              style={{ color: 'var(--win-sec)' }}
            >
              {activeNote.subtitle}
            </p>

            {/* Crisp editorial reading view by default; double-click or compose to edit */}
            {isEditing ? (
              <textarea
                value={activeNote.body}
                onChange={(e) => updateBody(e.target.value)}
                autoFocus
                spellCheck={false}
                aria-label="Note editor"
                style={{ color: 'var(--win-fg)', lineHeight: 1.7 }}
                className={`notes-textarea block min-h-[360px] w-full resize-none bg-transparent focus:outline-none ${
                  largeType ? 'text-[16px]' : 'text-[14.5px]'
                }`}
              />
            ) : (
              <div
                onDoubleClick={() => setIsEditing(true)}
                title="Double-click to edit"
                className="min-h-[200px] break-words"
              >
                <NoteEssayBody body={activeNote.body} largeType={largeType} />
              </div>
            )}

            {activeNote.linkUrl && activeNote.linkLabel && (
              <a
                href={activeNote.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-block text-[14.5px] font-normal text-[#007aff] hover:underline break-words"
              >
                {activeNote.linkLabel}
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
    <div className="flex h-full overflow-hidden">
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
        className="flex-1 flex flex-col min-w-0"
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

        <div className="flex-1 overflow-auto p-6 os-scroll">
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
            <div className="space-y-6 max-w-[660px]">
              <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">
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
                className="relative w-full max-w-[660px] rounded-[12px] overflow-hidden"
                style={{ height: selectedAlbum.embedHeight, background: 'transparent' }}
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
                  src={`${selectedAlbum.embedUrl}?theme=light`}
                  title={selectedAlbum.title}
                  height={selectedAlbum.embedHeight}
                  loading="lazy"
                  onLoad={() => setIframeLoadedId(selectedAlbum.id)}
                  allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
                  sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
                  className="relative z-10 w-full border-0"
                  style={{
                    width: '100%',
                    maxWidth: '660px',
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
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {artistGroups.map((group) => (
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
              <div
                className="grid gap-x-5 gap-y-6"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 168px))' }}
              >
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
  const [doneById, setDoneById] = useState(() => readStoredJson('athrvv-reminders-done', {}))
  const [extraItemsByListId, setExtraItemsByListId] = useState(() => readStoredJson('athrvv-reminders-extra', {}))
  const lists = useMemo(
    () =>
      REMINDER_LISTS.map((list) => {
        const merged = [...list.items, ...(extraItemsByListId[list.id] ?? [])]
        return {
          ...list,
          items: merged.map((item) => ({
            ...item,
            done: item.id in doneById ? Boolean(doneById[item.id]) : Boolean(item.done),
          })),
        }
      }),
    [doneById, extraItemsByListId]
  )
  const [viewMode, setViewMode] = useState('all') // 'all' | 'today' | list.id
  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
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
    setDoneById((prev) => {
      const next = { ...prev, [itemId]: nextDone }
      writeStoredJson('athrvv-reminders-done', next)
      return next
    })
  }

  const handleAddItem = (e) => {
    e.preventDefault()
    const trimmed = newText.trim()
    if (!trimmed || lists.length === 0) return
    const targetId = visibleLists[0]?.id ?? lists[0].id
    const freshItem = { id: `r-${Date.now()}`, text: trimmed, done: false }
    setExtraItemsByListId((prev) => {
      const next = {
        ...prev,
        [targetId]: [...(prev[targetId] ?? []), freshItem],
      }
      writeStoredJson('athrvv-reminders-extra', next)
      return next
    })
    setNewText('')
    setAdding(false)
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* 210px translucent Apple Reminders sidebar */}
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

          <div className="px-2.5 pb-4 space-y-4 overflow-auto os-scroll flex-1">
            {/* Compact 2-column summary tiles: All (charcoal active) & Today */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`rounded-[11px] px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  viewMode === 'all' ? 'shadow-sm' : 'shadow-[0_0_0_0.5px_var(--win-sep)] hover:opacity-90'
                }`}
                style={{
                  background: viewMode === 'all' ? '#48484a' : 'var(--win-card)',
                  color: viewMode === 'all' ? '#ffffff' : 'var(--win-fg)',
                }}
              >
                <span
                  className="h-[22px] w-[22px] rounded-full flex items-center justify-center"
                  style={{
                    background: viewMode === 'all' ? 'rgba(255,255,255,0.22)' : '#636366',
                    color: '#ffffff',
                  }}
                >
                  <List className="h-3 w-3" strokeWidth={2.4} />
                </span>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                  <span
                    className="text-[11px] font-semibold leading-none"
                    style={{ color: viewMode === 'all' ? 'rgba(255,255,255,0.92)' : 'var(--win-sec)' }}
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
                className={`rounded-[11px] px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  viewMode === 'today' ? 'shadow-sm' : 'shadow-[0_0_0_0.5px_var(--win-sep)] hover:opacity-90'
                }`}
                style={{
                  background: viewMode === 'today' ? '#007aff' : 'var(--win-card)',
                  color: viewMode === 'today' ? '#ffffff' : 'var(--win-fg)',
                }}
              >
                <span
                  className="h-[22px] w-[22px] rounded-full flex items-center justify-center text-[10.5px] font-bold tabular-nums leading-none"
                  style={{
                    background: viewMode === 'today' ? 'rgba(255,255,255,0.24)' : '#007aff',
                    color: '#ffffff',
                  }}
                >
                  {todayDay}
                </span>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                  <span
                    className="text-[11px] font-semibold leading-none"
                    style={{ color: viewMode === 'today' ? 'rgba(255,255,255,0.92)' : 'var(--win-sec)' }}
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
        {/* Top bar (solid opaque surface so scrolling items never peek behind it) */}
        <div
          onPointerDown={chrome?.onDragStart}
          onDoubleClick={chrome?.onDoubleClick}
          style={{ background: 'var(--win-bg)' }}
          className={`os-win-topbar relative z-10 h-[52px] px-6 flex items-center justify-between os-hairline-b shrink-0 select-none ${
            chrome?.isMaximized || chrome?.isPhone ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <span className="text-[15px] font-semibold tracking-tight">{REMINDERS_WINDOW_TITLE}</span>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Add reminder"
            title="Add reminder"
            className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 opacity-75 hover:opacity-100 cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
          </button>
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
            style={{ color: viewMode === 'all' ? '#48484a' : 'var(--win-fg)' }}
          >
            {pageHeading}
          </h2>

          {adding && (
            <form onSubmit={handleAddItem} className="mb-5 flex items-center gap-2 os-hairline-b pb-3">
              <span className="h-[18px] w-[18px] rounded-full border border-zinc-400/70 shrink-0" />
              <input
                type="text"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder={`New item in ${visibleLists[0]?.title ?? 'list'}…`}
                autoFocus
                className="flex-1 bg-transparent text-[13.5px] focus:outline-none placeholder:opacity-45"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-full bg-[#007aff] text-white text-[11.5px] font-semibold cursor-pointer"
              >
                Add
              </button>
            </form>
          )}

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
    const senderLine =
      nameClean && emailClean
        ? `${nameClean} <${emailClean}>`
        : nameClean || emailClean
    const fullBody = senderLine ? `${message.trim()}\n\n— ${senderLine}` : message.trim()
    const mailto = `mailto:${SITE_PROFILE.email}?subject=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(fullBody)}`
    window.open(mailto, '_blank', 'noopener,noreferrer')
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
        placeholder={MAIL_CONFIG.bodyPlaceholder}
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
        <div className="font-wordmark text-[30px] leading-none">{SITE_PROFILE.brand}</div>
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
              <td className="text-left font-medium align-top">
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
