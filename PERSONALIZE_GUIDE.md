# Personalizing Atharv OS

All editable copy, links, notes, checklists, wallpapers, skills, and Apple Music embeds live in one single file:

**`src/data/profileData.json`**

Edit any value there, save, and the entire desktop updates automatically (no need to hunt through `.jsx` components).

---

## Quick Section Map

| JSON Key | Where It Appears |
| --- | --- |
| `site` | Menu Bar brand (`atharv`), Bio Card wordmark/tagline/bio, `Delhi · IST` status text, `Work with me` label, Wi-Fi SSID, Battery & Sound jokes, copyright, social links |
| `wallpapers` | Desktop Day/Night backgrounds, Settings → Wallpaper picker, and Lock Screen background |
| `desktopIcons` | Right-aligned Desktop double-click icons (`Socials`, `About.txt`, `Skills`) |
| `aboutSpecs` | `atharv → About Atharv` 6-row spec table |
| `appAbout` | `<ActiveApp> → About <App>` modal titles & italic subtitles |
| `gymSplit` | Status popover (`Delhi · IST`), Notification Center widget, Mobile Home widget |
| `notifications` | Notification Center & Lock Screen cards |
| `nowReading` | Notification Center `Now Reading` widget card & progress bar |
| `safari` | Safari Start Page heading, subtitle, URL pill, and 4 profile cards |
| `terminal` | Terminal titlebar, prompt (`user@host`), skills path, intro comments, `About.txt`, clickable skills, Easter egg replies |
| `notes` | Notes italic tagline, folders (`Writing`, `Dev Log`), and Markdown-style articles |
| `music` | Music italic tagline and all Apple Music album/single entries & embeds |
| `reminders` | Reminders header title, intro caption, and checkable lists |
| `mail` | Compose topic pills, default subject suffix, body placeholder, editorial footer lines, and sent banner |
| `trash` | Trash `Empty` message and 4 list-view items |
| `easterEggs` | Sound `100%` HUD toast and Bio Card 5-click secret toast |

---

## Common Recipes

### 1. Add a New Wallpaper (Auto-Adaptive Liquid Glass!)
1. Drop your image file into `public/wallpapers/` (e.g. `public/wallpapers/sunset.jpg`).
2. Add one entry to `wallpapers` in `src/data/profileData.json`:
   ```json
   {
     "id": "sunset",
     "label": "Sunset",
     "src": "/wallpapers/sunset.jpg",
     "fallbackGradient": "linear-gradient(180deg, #ff7e5f 0%, #feb47b 100%)",
     "position": "50% 50%"
   }
   ```
3. Glass tints for the Menu Bar, Bio Card, and Dock automatically adapt to the image via `src/utils/wallpaperTheme.js`!

### 2. Add a New Note
Add an object inside `notes.folders[0].notes` (or `folders[1].notes`):
```json
{
  "id": "my-new-note",
  "title": "My New Note",
  "date": "Today",
  "pinned": false,
  "subtitle": "Short italic subheading.",
  "body": "Paragraph one.\n\nParagraph two."
}
```

### 3. Add a New Reminder List
Add an object inside `reminders.lists`:
```json
{
  "id": "weekend",
  "title": "Weekend",
  "subtitle": "Low-stress reset tasks.",
  "note": "Optional meta note",
  "category": "Study",
  "today": true,
  "color": "#34c759",
  "items": [
    { "id": "w-1", "text": "Read 20 pages", "done": false }
  ]
}
```

### 4. Add a New Apple Music Album or Single
1. Save its square cover art in `public/covers/` (e.g. `public/covers/my-album.jpg`).
2. Add an entry to `music.albums`:
   ```json
   {
     "id": "my-album",
     "title": "Album Title",
     "artist": "Artist Name",
     "year": "2026",
     "type": "Album",
     "genre": "Indie",
     "note": "Short personal vibe note.",
     "cover": "/covers/my-album.jpg",
     "gradient": "from-indigo-500 via-purple-500 to-pink-500",
     "embedHeight": 450,
     "embedUrl": "https://embed.music.apple.com/in/album/..."
   }
   ```
   *(Use `"embedHeight": 450` so full artwork + Play bar display with no clipping. `appleMusicUrl` is derived automatically.)*
