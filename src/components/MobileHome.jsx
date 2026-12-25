import { BatteryCharging, Dumbbell } from 'lucide-react'
import {
  SafariIcon,
  ProjectsIcon,
  TerminalIcon,
  NotesIcon,
  MusicIcon,
  RemindersIcon,
  MailIcon,
  TrashIcon,
  SettingsIcon,
  FinderIcon,
} from './AppIcons'
import { SITE_PROFILE, GYM_SPLIT_TITLE, GYM_SPLIT } from '../data/siteData'

const GRID_APPS = [
  { id: 'finder', label: 'Finder', Icon: FinderIcon },
  { id: 'safari', label: 'Safari', Icon: SafariIcon },
  { id: 'projects', label: 'Projects', Icon: ProjectsIcon },
  { id: 'terminal', label: 'Terminal', Icon: TerminalIcon },
  { id: 'notes', label: 'Notes', Icon: NotesIcon },
  { id: 'music', label: 'Music', Icon: MusicIcon },
  { id: 'reminders', label: 'Reminders', Icon: RemindersIcon },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon },
  { id: 'trash', label: 'Trash', Icon: TrashIcon },
]

const MOBILE_DOCK = [
  { id: 'safari', label: 'Safari', Icon: SafariIcon },
  { id: 'notes', label: 'Notes', Icon: NotesIcon },
  { id: 'music', label: 'Music', Icon: MusicIcon },
  { id: 'mail', label: 'Mail', Icon: MailIcon },
]

export default function MobileHome({ timeText, onOpenApp }) {
  return (
    <div className="fixed inset-0 z-[15] flex flex-col px-4 pt-2 pb-4 text-white select-none">
      {/* iOS Status Bar */}
      <div className="flex items-center justify-between px-2 py-1 text-[13px] font-semibold">
        <span className="tabular-nums">{timeText}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] opacity-85">{SITE_PROFILE.city}</span>
          <BatteryCharging className="h-4 w-4" />
        </div>
      </div>

      {/* Stacked Frosted Widgets */}
      <div className="mt-3 space-y-2.5">
        <div className="os-bio-card p-4 text-white">
          <div className="font-wordmark text-[28px] leading-none">{SITE_PROFILE.brand}</div>
          <p className="font-editorial text-[17px] text-white/92 mt-1.5">
            {SITE_PROFILE.tagline}
          </p>
          <p className="text-[12px] text-white/80 leading-snug mt-1">
            {SITE_PROFILE.bio}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenApp('reminders')}
          className="w-full os-bio-card p-3.5 text-left flex items-center justify-between gap-3 text-white cursor-pointer"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/75 uppercase tracking-wide">
              <Dumbbell className="h-3.5 w-3.5 text-emerald-400" />
              <span>{SITE_PROFILE.statusLabel}</span>
            </div>
            <div className="text-[13px] font-semibold mt-0.5 truncate">
              {GYM_SPLIT_TITLE}
            </div>
            <div className="text-[11px] text-white/70 truncate">
              {GYM_SPLIT.map((g) => g.day).join(' · ')}
            </div>
          </div>
          <span className="text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-white/18 shrink-0">
            Open
          </span>
        </button>
      </div>

      {/* 4-column App Grid */}
      <div className="mt-5 grid grid-cols-4 gap-y-4 gap-x-2 px-1">
        {GRID_APPS.map((item) => {
          const AppIcon = item.Icon
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenApp(item.target ?? item.id)}
              className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
            >
              <div className="w-[58px] h-[58px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)]">
                <AppIcon className="w-full h-full" />
              </div>
              <span className="text-[11.5px] font-medium text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.75)] truncate max-w-full">
                {item.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Bottom 4-icon Frosted Dock Pill */}
      <div className="mt-auto pt-4">
        <div className="os-dock mx-auto max-w-[340px] px-3 py-2.5 grid grid-cols-4 gap-2 place-items-center">
          {MOBILE_DOCK.map((item) => {
            const AppIcon = item.Icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenApp(item.id)}
                aria-label={item.label}
                className="w-[54px] h-[54px] active:scale-95 transition-transform cursor-pointer drop-shadow-[0_6px_10px_rgba(0,0,0,0.28)]"
              >
                <AppIcon className="w-full h-full" />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
