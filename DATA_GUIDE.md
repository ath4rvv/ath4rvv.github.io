# DATA_GUIDE.md — Safe Editing Guide

All editable portfolio content lives under `src/data/`. Edit only the JSON file for the feature you want to update, then run:

```bash
npm run check:data
npm run lint
npm run build
```

## File → App Map

| File | Powers | What to Edit |
| --- | --- | --- |
| `src/data/site.json` | Bio Card, Menu Bar, Control Center, Mail, Footer | Single source of truth for `brand`, `tagline`, `bio`, `city`, `email`, `domain`, `socials[]`, `wifiName`, `batteryNote`, `soundNote`, `cloneCommand`, `copyright` |
| `src/data/desktop.json` | Wallpaper, Desktop icons, Easter egg toasts | `wallpapers[]`, `desktopIcons[]`, `finderResumeToast`, `easterEggs` |
| `src/data/about.json` | `About athrvv` & `About <App>` dialogs | `aboutSpecs[]` (6 rows) and `appAbout.<appId>` subtitles |
| `src/data/notifications.json` | Status popover, Notification Center | `gymSplit` (title, shortLabel, days[]), `notifications[]`, `nowReading` |
| `src/data/safari.json` | Safari Start Page | `lede`, `urlLabel`, `bookmarks[]` |
| `src/data/terminal.json` | Terminal CLI | `windowTitle`, `user`, `host`, `skillsPath`, `introComments[]`, `aboutTxt`, `skills[]`, `footerCaption`, `easterEggs` |
| `src/data/notes.json` | Notes app | `lede`, `folders[]` and each folder's `notes[]` |
| `src/data/music.json` | Music app | `lede`, `albums[]` (artwork path under `public/covers/` + Apple Music embed URL) |
| `src/data/reminders.json` | Reminders app | `windowTitle`, `intro`, `lists[]` and each list's `items[]` |
| `src/data/mail.json` | Mail app | `topics[]`, `defaultSubjectSuffix`, `bodyPlaceholder`, `footerHeadline`, `footerNote`, `sentMessage` |
| `src/data/trash.json` | Trash app | `emptyMessage`, `items[]` |

> `src/data/index.js` combines all 11 files, and `src/data/siteData.js` re-exports named constants for compatibility. Never edit existing `id`s — UI selection and reminder checkmarks persist by `id`.

---

## Copy-Paste Examples

### 1. Add a Note (`src/data/notes.json` → inside a folder's `notes` array)
```json
{
  "id": "my-new-note",
  "title": "Short note title",
  "date": "Nov 2, 2026",
  "pinned": false,
  "subtitle": "one-line italic lead.",
  "body": "First paragraph.\n\n## 01 — section heading\n- bullet one\n- bullet two with `inline code`",
  "linkLabel": "Optional bottom link",
  "linkUrl": "https://github.com/ath4rvv"
}
```
*(Omit `linkLabel` and `linkUrl` if the note doesn't need a bottom link.)*

### 2. Add a Song / Album (`src/data/music.json` → `albums` array)
```json
{
  "id": "unique-song-slug",
  "title": "Track or Album Title",
  "artist": "Artist Name",
  "year": "2026",
  "type": "Single",
  "genre": "Indian Pop",
  "note": "short personal line.",
  "cover": "/covers/your-cover.jpg",
  "gradient": "from-zinc-700 via-zinc-800 to-neutral-950",
  "embedHeight": 450,
  "embedUrl": "https://embed.music.apple.com/in/album/example/1234567890"
}
```
*(Place the local image file inside `public/covers/` — `npm run check:data` verifies it exists.)*

### 3. Add a Reminder (`src/data/reminders.json` → inside a list's `items` array)
```json
{
  "id": "li-6",
  "text": "New task description",
  "done": false
}
```
*(Use a brand-new unique `id` across all lists; existing checkmarks stay attached to their own `id`s.)*
