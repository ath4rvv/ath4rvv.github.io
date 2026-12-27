// Compatibility re-export bridge backed by src/data/index.js (split JSON files).

import profileData from './index.js'

const toAppleMusicUrl = (embedUrl) =>
  embedUrl ? embedUrl.replace('embed.music.apple.com', 'music.apple.com') : ''

export const SITE_PROFILE = profileData.site
export const WALLPAPERS = profileData.wallpapers
export const DEFAULT_WALLPAPER_ID = 'night'
export const getWallpaperById = (id) =>
  WALLPAPERS.find((w) => w.id === id) ??
  WALLPAPERS.find((w) => w.id === DEFAULT_WALLPAPER_ID) ??
  WALLPAPERS[0]
export const getWallpaperTone = (wp) => wp?.tone ?? (wp?.id === 'day' ? 'day' : 'night')
export const DESKTOP_ICONS_CONFIG = profileData.desktopIcons
export const FINDER_RESUME_TOAST = profileData.finderResumeToast
export const ABOUT_COPYRIGHT = profileData.site.copyright
export const ABOUT_SPECS = profileData.aboutSpecs
export const APP_ABOUT = profileData.appAbout
export const GYM_SPLIT_TITLE = profileData.gymSplit.title
export const GYM_SPLIT_SHORT = profileData.gymSplit.shortLabel
export const GYM_SPLIT = profileData.gymSplit.days
export const NOTIFICATIONS = profileData.notifications
export const NOW_READING = profileData.nowReading

export const SAFARI_LEDE = profileData.safari.lede
export const SAFARI_URL_LABEL = profileData.safari.urlLabel
export const SAFARI_BOOKMARKS = profileData.safari.bookmarks

export const PROJECTS_LEDE = profileData.projects.lede
export const PROJECTS_ITEMS = profileData.projects.items

export function findProjectBySlug(slug) {
  const target = String(slug ?? '').trim().toLowerCase()
  if (!target) return null
  return (
    PROJECTS_ITEMS.find((p) => p.slug.toLowerCase() === target || slugify(p.title) === target) ??
    null
  )
}

export const TERMINAL_CONFIG = profileData.terminal
export const TERMINAL_INTRO_COMMENTS = profileData.terminal.introComments
export const TERMINAL_ABOUT_TXT = profileData.terminal.aboutTxt
export const TERMINAL_SKILLS = profileData.terminal.skills

export const NOTES_LEDE = profileData.notes.lede
export const NOTES_FOLDERS = profileData.notes.folders

export function slugify(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/['’‘"`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function findNoteBySlug(slug) {
  const target = String(slug ?? '').trim().toLowerCase()
  if (!target) return null
  for (const folder of NOTES_FOLDERS) {
    const note = folder.notes.find((n) => slugify(n.title) === target)
    if (note) return { folderId: folder.id, noteId: note.id, note }
  }
  return null
}

export const MUSIC_LEDE = profileData.music.lede
export const MUSIC_ALBUMS = profileData.music.albums.map((album) => ({
  ...album,
  appleMusicUrl: toAppleMusicUrl(album.embedUrl),
}))

export const REMINDERS_WINDOW_TITLE = profileData.reminders.windowTitle
export const REMINDERS_INTRO = profileData.reminders.intro
export const REMINDER_LISTS = profileData.reminders.lists

export const MAIL_CONFIG = profileData.mail
export const MAIL_TOPICS = profileData.mail.topics

export const TRASH_EMPTY_MESSAGE = profileData.trash.emptyMessage
export const TRASH_ITEMS = profileData.trash.items

export const EASTER_EGG_TOASTS = profileData.easterEggs
