import { useId } from 'react'

function useSafeId(prefix) {
  const raw = useId()
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`
}

// Clean transparent macOS icon wrapper — zero artificial dark rim or clipped box
function LiquidIconImg({ src, alt, className = 'w-full h-full', imgClassName = '' }) {
  return (
    <span className={`os-lq-icon ${className}`}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        decoding="async"
        className={`w-full h-full object-contain select-none pointer-events-none ${imgClassName}`}
      />
    </span>
  )
}

export function FinderIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/finder.webp" alt="Finder" className={className} />
}

export function SafariIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/safari.webp" alt="Safari" className={className} />
}

export function ProjectsIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/projects.svg" alt="Projects" className={className} />
}

export function TerminalIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/terminal.webp" alt="Terminal" className={className} />
}

export function NotesIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/notes.webp" alt="Notes" className={className} />
}

export function MusicIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/music.webp" alt="Music" className={className} />
}

export function RemindersIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/reminders.webp" alt="Reminders" className={className} />
}

export function MailIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/mail.webp" alt="Mail" className={className} />
}

export function SettingsIcon({ className = 'w-full h-full' }) {
  return (
    <LiquidIconImg
      src="/icons/settings.png"
      alt="Settings"
      className={className}
      imgClassName="p-[1.5px]"
    />
  )
}

export function TrashIcon({ className = 'w-full h-full' }) {
  return (
    <LiquidIconImg
      src="/icons/trash-full.svg"
      alt="Trash"
      className={className}
      imgClassName="p-[3px]"
    />
  )
}

export function FolderIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/folder.svg" alt="Folder" className={className} />
}

export function SkillsIcon({ className = 'w-full h-full' }) {
  return <LiquidIconImg src="/icons/folder.svg" alt="Skills" className={className} />
}

export function TextFileIcon({ className = 'w-full h-full' }) {
  const id = useSafeId('txt')
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E4E9F1" />
        </linearGradient>
        <filter id={`${id}-sh`} x="-15%" y="-10%" width="130%" height="128%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#0F172A" floodOpacity="0.22" />
        </filter>
      </defs>
      <g filter={`url(#${id}-sh)`}>
        <path
          d="M24 12 L74 12 L98 36 L98 102 C98 107.5 93.5 112 88 112 L24 112 C18.5 112 14 107.5 14 102 L14 22 C14 16.5 18.5 12 24 12 Z"
          fill={`url(#${id}-paper)`}
          stroke="#C5CEDB"
          strokeWidth="0.7"
        />
        <path d="M74 12 L74 32 C74 34.2 75.8 36 78 36 L98 36 Z" fill="#CBD5E1" />
        <g fill="#94A3B8">
          <rect x="28" y="48" width="46" height="5" rx="2.5" />
          <rect x="28" y="61" width="56" height="5" rx="2.5" opacity="0.7" />
          <rect x="28" y="74" width="52" height="5" rx="2.5" opacity="0.7" />
          <rect x="28" y="87" width="38" height="5" rx="2.5" opacity="0.55" />
        </g>
      </g>
    </svg>
  )
}

export function PdfFileIcon({ className = 'w-full h-full' }) {
  const id = useSafeId('pdf')
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#ECEEF3" />
        </linearGradient>
      </defs>
      <path
        d="M24 12 L74 12 L98 36 L98 102 C98 107.5 93.5 112 88 112 L24 112 C18.5 112 14 107.5 14 102 L14 22 C14 16.5 18.5 12 24 12 Z"
        fill={`url(#${id}-paper)`}
        stroke="#C5CEDB"
        strokeWidth="0.7"
      />
      <path d="M74 12 L74 32 C74 34.2 75.8 36 78 36 L98 36 Z" fill="#CBD5E1" />
      <rect x="24" y="64" width="58" height="24" rx="5" fill="#EF4444" />
      <text
        x="53"
        y="81"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="14.5"
        fontWeight="700"
        fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif"
      >
        PDF
      </text>
      <rect x="28" y="42" width="42" height="5" rx="2.5" fill="#94A3B8" opacity="0.6" />
      <rect x="28" y="52" width="52" height="4.5" rx="2.25" fill="#94A3B8" opacity="0.4" />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*       Authentic Crisp Vector Social Brand Squircle Tiles (for Safari)      */
/* -------------------------------------------------------------------------- */

export function SocialBrandIcon({ id, className = 'w-full h-full' }) {
  if (id === 'github') {
    return (
      <div
        className={`relative rounded-[22.5%] bg-gradient-to-b from-[#2b3137] via-[#1b1f23] to-[#0d1117] flex items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.22)] overflow-hidden ${className}`}
      >
        <svg viewBox="0 0 98 96" className="w-[56%] h-[56%] fill-white relative z-10" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z"
          />
        </svg>
      </div>
    )
  }

  if (id === 'linkedin') {
    return (
      <div
        className={`relative rounded-[22.5%] bg-[#0A66C2] flex items-center justify-center shadow-[0_6px_16px_rgba(10,102,194,0.28),inset_0_1px_0_rgba(255,255,255,0.28)] overflow-hidden ${className}`}
      >
        <svg viewBox="0 0 24 24" className="w-[56%] h-[56%] fill-white relative z-10" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      </div>
    )
  }

  if (id === 'x') {
    return (
      <div
        className={`relative rounded-[22.5%] bg-[#000000] flex items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] overflow-hidden ${className}`}
      >
        <svg viewBox="0 0 24 24" className="w-[46%] h-[46%] fill-white relative z-10" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </div>
    )
  }

  // Official Instagram multi-stop radial gradient squircle
  return (
    <div
      className={`relative rounded-[22.5%] flex items-center justify-center shadow-[0_6px_16px_rgba(214,41,118,0.28),inset_0_1px_0_rgba(255,255,255,0.28)] overflow-hidden ${className}`}
      style={{
        background:
          'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
      }}
    >
      <svg viewBox="0 0 24 24" className="w-[54%] h-[54%] fill-white relative z-10" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    </div>
  )
}
