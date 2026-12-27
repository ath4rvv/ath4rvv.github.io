import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DATA_DIR = path.join(ROOT, 'src', 'data')
const PUBLIC_DIR = path.join(ROOT, 'public')

const errors = []
const fail = (file, msg) => errors.push(`[${file}] ${msg}`)

function readJson(fileName) {
  const full = path.join(DATA_DIR, fileName)
  if (!fs.existsSync(full)) {
    fail(fileName, 'Missing required data file')
    return null
  }
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'))
  } catch (err) {
    fail(fileName, `Invalid JSON: ${err.message}`)
    return null
  }
}

const isStr = (v) => typeof v === 'string'
const isNonEmptyStr = (v) => typeof v === 'string' && v.trim().length > 0
const isNum = (v) => typeof v === 'number' && Number.isFinite(v)
const isBool = (v) => typeof v === 'boolean'
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const isArr = (v) => Array.isArray(v)

function checkStr(file, obj, key, { allowEmpty = false } = {}) {
  if (!isObj(obj) || !(key in obj)) {
    fail(file, `Missing required field "${key}"`)
    return false
  }
  if (!isStr(obj[key]) || (!allowEmpty && obj[key].trim().length === 0)) {
    fail(file, `Field "${key}" must be a ${allowEmpty ? '' : 'non-empty '}string`)
    return false
  }
  return true
}

function checkUrl(file, label, value) {
  if (!isNonEmptyStr(value)) {
    fail(file, `${label} must be a valid URL string`)
    return
  }
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      fail(file, `${label} must use http or https protocol (got "${value}")`)
    }
  } catch {
    fail(file, `${label} is not a valid URL: "${value}"`)
  }
}

function checkLocalAsset(file, label, value) {
  if (!isNonEmptyStr(value)) {
    fail(file, `${label} must be a non-empty asset path`)
    return
  }
  if (/^https?:\/\//i.test(value)) return
  const rel = value.replace(/^\/+/, '')
  const target = path.join(PUBLIC_DIR, rel)
  if (!fs.existsSync(target)) {
    fail(file, `${label} references missing local asset: "${value}" (expected at public/${rel})`)
  }
}

function checkUniqueIds(file, listName, items) {
  if (!isArr(items)) {
    fail(file, `"${listName}" must be an array`)
    return false
  }
  const seen = new Set()
  items.forEach((item, idx) => {
    if (!isObj(item)) {
      fail(file, `${listName}[${idx}] must be an object`)
      return
    }
    if (!isNonEmptyStr(item.id)) {
      fail(file, `${listName}[${idx}] is missing a non-empty string "id"`)
      return
    }
    if (seen.has(item.id)) {
      fail(file, `Duplicate id "${item.id}" in ${listName}`)
    }
    seen.add(item.id)
  })
  return true
}

// 1. site.json
const site = readJson('site.json')
if (site) {
  for (const k of [
    'brand',
    'menuBrand',
    'fullName',
    'leadName',
    'tagline',
    'bio',
    'city',
    'locationFooter',
    'timezone',
    'timezoneLabel',
    'domain',
    'domainUrl',
    'statusLabel',
    'statusDetail',
    'workWithMeLabel',
    'email',
    'wifiName',
    'batteryNote',
    'soundNote',
    'githubRepo',
    'cloneCommand',
    'copyright',
  ]) {
    checkStr('site.json', site, k)
  }
  if (isStr(site.domainUrl)) checkUrl('site.json', 'domainUrl', site.domainUrl)
  if (isStr(site.githubRepo)) checkUrl('site.json', 'githubRepo', site.githubRepo)
  if (checkUniqueIds('site.json', 'socials', site.socials)) {
    site.socials.forEach((s, i) => {
      checkStr('site.json', s, 'label')
      checkStr('site.json', s, 'handle')
      checkUrl('site.json', `socials[${i}].url`, s.url)
    })
  }
}

// 2. desktop.json
const desktop = readJson('desktop.json')
if (desktop) {
  if (checkUniqueIds('desktop.json', 'wallpapers', desktop.wallpapers)) {
    const validTones = new Set(['day', 'night'])
    desktop.wallpapers.forEach((wp, i) => {
      checkStr('desktop.json', wp, 'label')
      checkLocalAsset('desktop.json', `wallpapers[${i}].src`, wp.src)
      checkStr('desktop.json', wp, 'fallbackGradient')
      checkStr('desktop.json', wp, 'position')
      if (wp.pixelArt !== undefined && !isBool(wp.pixelArt)) {
        fail('desktop.json', `wallpapers[${i}].pixelArt must be a boolean`)
      }
      if (wp.tone !== undefined && !validTones.has(wp.tone)) {
        fail('desktop.json', `wallpapers[${i}].tone must be "day" or "night"`)
      }
      if (wp.objectPosition !== undefined && !isNonEmptyStr(wp.objectPosition)) {
        fail('desktop.json', `wallpapers[${i}].objectPosition must be a non-empty string`)
      }
    })
  }
  if (checkUniqueIds('desktop.json', 'desktopIcons', desktop.desktopIcons)) {
    desktop.desktopIcons.forEach((ic) => {
      checkStr('desktop.json', ic, 'label')
      checkStr('desktop.json', ic, 'iconType')
      checkStr('desktop.json', ic, 'target')
    })
  }
  checkStr('desktop.json', desktop, 'finderResumeToast')
  if (!isObj(desktop.easterEggs)) {
    fail('desktop.json', 'Missing object "easterEggs"')
  } else {
    checkStr('desktop.json', desktop.easterEggs, 'maxVolumeToast')
    checkStr('desktop.json', desktop.easterEggs, 'bioSecretToast')
  }
}

// 3. about.json
const about = readJson('about.json')
if (about) {
  if (checkUniqueIds('about.json', 'aboutSpecs', about.aboutSpecs)) {
    about.aboutSpecs.forEach((s) => {
      checkStr('about.json', s, 'label')
      checkStr('about.json', s, 'value')
    })
  }
  if (!isObj(about.appAbout)) {
    fail('about.json', 'Missing object "appAbout"')
  } else {
    for (const [k, v] of Object.entries(about.appAbout)) {
      if (!isObj(v)) fail('about.json', `appAbout.${k} must be an object`)
      else {
        checkStr('about.json', v, 'name')
        checkStr('about.json', v, 'subtitle')
      }
    }
  }
}

// 4. notifications.json
const notifications = readJson('notifications.json')
if (notifications) {
  if (!isObj(notifications.gymSplit)) {
    fail('notifications.json', 'Missing object "gymSplit"')
  } else {
    checkStr('notifications.json', notifications.gymSplit, 'title')
    checkStr('notifications.json', notifications.gymSplit, 'shortLabel')
    if (checkUniqueIds('notifications.json', 'gymSplit.days', notifications.gymSplit.days)) {
      notifications.gymSplit.days.forEach((d) => {
        checkStr('notifications.json', d, 'day')
        checkStr('notifications.json', d, 'focus')
      })
    }
  }
  if (checkUniqueIds('notifications.json', 'notifications', notifications.notifications)) {
    notifications.notifications.forEach((n) => {
      checkStr('notifications.json', n, 'app')
      checkStr('notifications.json', n, 'icon')
      checkStr('notifications.json', n, 'title')
      checkStr('notifications.json', n, 'body')
      checkStr('notifications.json', n, 'time')
    })
  }
  if (!isObj(notifications.nowReading)) {
    fail('notifications.json', 'Missing object "nowReading"')
  } else {
    checkStr('notifications.json', notifications.nowReading, 'title')
    checkStr('notifications.json', notifications.nowReading, 'book')
    checkStr('notifications.json', notifications.nowReading, 'author')
    if (!isNum(notifications.nowReading.progress) || notifications.nowReading.progress < 0 || notifications.nowReading.progress > 100) {
      fail('notifications.json', 'nowReading.progress must be a number between 0 and 100')
    }
  }
}

// 5. safari.json
const safari = readJson('safari.json')
if (safari) {
  checkStr('safari.json', safari, 'lede')
  checkStr('safari.json', safari, 'urlLabel')
  if (checkUniqueIds('safari.json', 'bookmarks', safari.bookmarks)) {
    safari.bookmarks.forEach((b, i) => {
      checkStr('safari.json', b, 'name')
      checkStr('safari.json', b, 'subtitle')
      checkStr('safari.json', b, 'description')
      checkUrl('safari.json', `bookmarks[${i}].url`, b.url)
    })
  }
}

// 6. terminal.json
const terminal = readJson('terminal.json')
if (terminal) {
  for (const k of ['windowTitle', 'user', 'host', 'skillsPath', 'osLabel', 'hostLabel', 'shellLabel', 'aboutTxt', 'footerCaption']) {
    checkStr('terminal.json', terminal, k)
  }
  if (!isArr(terminal.introComments) || !terminal.introComments.every(isStr)) {
    fail('terminal.json', '"introComments" must be an array of strings')
  }
  if (checkUniqueIds('terminal.json', 'skills', terminal.skills)) {
    terminal.skills.forEach((s, i) => {
      checkStr('terminal.json', s, 'name')
      checkStr('terminal.json', s, 'desc')
      checkStr('terminal.json', s, 'stack')
      checkUrl('terminal.json', `skills[${i}].url`, s.url)
    })
  }
  if (!isObj(terminal.easterEggs)) {
    fail('terminal.json', 'Missing object "easterEggs"')
  } else {
    for (const k of ['monsterText', 'touchgrassText', 'auraText', 'hireText', 'rmRfText', 'matrixText']) {
      checkStr('terminal.json', terminal.easterEggs, k)
    }
    if (!isArr(terminal.easterEggs.secretHints) || !terminal.easterEggs.secretHints.every(isStr)) {
      fail('terminal.json', '"easterEggs.secretHints" must be an array of strings')
    }
  }
}

// 7. notes.json
const notes = readJson('notes.json')
if (notes) {
  checkStr('notes.json', notes, 'lede', { allowEmpty: true })
  if (checkUniqueIds('notes.json', 'folders', notes.folders)) {
    const allNoteIds = new Set()
    notes.folders.forEach((folder, fIdx) => {
      checkStr('notes.json', folder, 'label')
      if (!isArr(folder.notes)) {
        fail('notes.json', `folders[${fIdx}].notes must be an array`)
        return
      }
      folder.notes.forEach((note, nIdx) => {
        if (!isObj(note)) {
          fail('notes.json', `folders[${fIdx}].notes[${nIdx}] must be an object`)
          return
        }
        if (!isNonEmptyStr(note.id)) {
          fail('notes.json', `folders[${fIdx}].notes[${nIdx}] is missing non-empty string "id"`)
        } else if (allNoteIds.has(note.id)) {
          fail('notes.json', `Duplicate note id "${note.id}" across folders`)
        } else {
          allNoteIds.add(note.id)
        }
        checkStr('notes.json', note, 'title')
        checkStr('notes.json', note, 'date', { allowEmpty: true })
        checkStr('notes.json', note, 'subtitle', { allowEmpty: true })
        checkStr('notes.json', note, 'body', { allowEmpty: true })
        if (!isBool(note.pinned)) {
          fail('notes.json', `notes["${note.id ?? nIdx}"].pinned must be a boolean`)
        }
        if (note.linkUrl !== undefined && note.linkUrl !== '') {
          checkUrl('notes.json', `notes["${note.id ?? nIdx}"].linkUrl`, note.linkUrl)
        }
        if (note.linkLabel !== undefined && !isStr(note.linkLabel)) {
          fail('notes.json', `notes["${note.id ?? nIdx}"].linkLabel must be a string`)
        }
      })
    })
  }
}

// 8. music.json
const music = readJson('music.json')
if (music) {
  checkStr('music.json', music, 'lede', { allowEmpty: true })
  if (checkUniqueIds('music.json', 'albums', music.albums)) {
    music.albums.forEach((a, i) => {
      checkStr('music.json', a, 'title')
      checkStr('music.json', a, 'artist')
      checkStr('music.json', a, 'year')
      checkStr('music.json', a, 'type')
      checkStr('music.json', a, 'genre')
      checkStr('music.json', a, 'note', { allowEmpty: true })
      checkStr('music.json', a, 'gradient')
      if (!isNum(a.embedHeight) || a.embedHeight <= 0) {
        fail('music.json', `albums[${i}].embedHeight must be a positive number`)
      }
      if (a.cover) checkLocalAsset('music.json', `albums[${i}].cover`, a.cover)
      if (a.embedUrl) checkUrl('music.json', `albums[${i}].embedUrl`, a.embedUrl)
    })
  }
}

// 9. reminders.json
const reminders = readJson('reminders.json')
if (reminders) {
  checkStr('reminders.json', reminders, 'windowTitle')
  checkStr('reminders.json', reminders, 'intro', { allowEmpty: true })
  if (checkUniqueIds('reminders.json', 'lists', reminders.lists)) {
    const allItemIds = new Set()
    reminders.lists.forEach((list, lIdx) => {
      checkStr('reminders.json', list, 'title')
      checkStr('reminders.json', list, 'subtitle', { allowEmpty: true })
      checkStr('reminders.json', list, 'note', { allowEmpty: true })
      checkStr('reminders.json', list, 'category')
      checkStr('reminders.json', list, 'color')
      if (!isBool(list.today)) {
        fail('reminders.json', `lists[${lIdx}].today must be a boolean`)
      }
      if (!isArr(list.items)) {
        fail('reminders.json', `lists[${lIdx}].items must be an array`)
        return
      }
      list.items.forEach((item, iIdx) => {
        if (!isObj(item)) {
          fail('reminders.json', `lists[${lIdx}].items[${iIdx}] must be an object`)
          return
        }
        if (!isNonEmptyStr(item.id)) {
          fail('reminders.json', `lists[${lIdx}].items[${iIdx}] is missing non-empty string "id"`)
        } else if (allItemIds.has(item.id)) {
          fail('reminders.json', `Duplicate reminder item id "${item.id}" across lists`)
        } else {
          allItemIds.add(item.id)
        }
        checkStr('reminders.json', item, 'text')
        if (!isBool(item.done)) {
          fail('reminders.json', `reminders item "${item.id ?? iIdx}".done must be a boolean`)
        }
      })
    })
  }
}

// 10. mail.json
const mail = readJson('mail.json')
if (mail) {
  if (!isArr(mail.topics) || !mail.topics.every(isNonEmptyStr)) {
    fail('mail.json', '"topics" must be an array of non-empty strings')
  }
  for (const k of ['defaultSubjectSuffix', 'bodyPlaceholder', 'footerHeadline', 'footerNote', 'sentMessage']) {
    checkStr('mail.json', mail, k)
  }
}

// 11. trash.json
const trash = readJson('trash.json')
if (trash) {
  checkStr('trash.json', trash, 'emptyMessage')
  if (checkUniqueIds('trash.json', 'items', trash.items)) {
    trash.items.forEach((t) => {
      checkStr('trash.json', t, 'name')
      checkStr('trash.json', t, 'kind')
      checkStr('trash.json', t, 'note', { allowEmpty: true })
      checkStr('trash.json', t, 'iconType')
    })
  }
}

// 12. projects.json
const projects = readJson('projects.json')
if (projects) {
  checkStr('projects.json', projects, 'lede')
  if (checkUniqueIds('projects.json', 'items', projects.items)) {
    const seenSlugs = new Set()
    const validStatuses = new Set(['shipped', 'active', 'building'])
    projects.items.forEach((p, i) => {
      for (const k of ['slug', 'title', 'summary', 'tagline', 'status', 'statusLabel', 'year', 'category', 'icon', 'previewKind', 'overview']) {
        checkStr('projects.json', p, k)
      }
      if (isStr(p.slug)) {
        if (seenSlugs.has(p.slug)) fail('projects.json', `Duplicate slug "${p.slug}" in items`)
        seenSlugs.add(p.slug)
      }
      if (isStr(p.status) && !validStatuses.has(p.status)) {
        fail('projects.json', `items[${i}].status must be one of: shipped, active, building`)
      }
      if (!isArr(p.stack) || !p.stack.every(isNonEmptyStr)) {
        fail('projects.json', `items[${i}].stack must be an array of non-empty strings`)
      }
      if (checkUniqueIds('projects.json', `items[${i}].specs`, p.specs)) {
        p.specs.forEach((s) => {
          checkStr('projects.json', s, 'label')
          checkStr('projects.json', s, 'value')
        })
      }
      if (p.primaryAction) {
        checkStr('projects.json', p.primaryAction, 'label')
        checkUrl('projects.json', `items[${i}].primaryAction.url`, p.primaryAction.url)
      }
      if (p.noteAction) {
        checkStr('projects.json', p.noteAction, 'label')
        checkStr('projects.json', p.noteAction, 'hash')
      }
      if (p.cloneCommand !== undefined) {
        checkStr('projects.json', p, 'cloneCommand')
      }
    })
  }
}

if (errors.length > 0) {
  console.error(`\ncheck:data failed with ${errors.length} error(s):\n`)
  errors.forEach((e) => console.error(`  - ${e}`))
  process.exit(1)
}

console.log('check:data passed — 12 data files validated (types, unique IDs, URLs, local public/ assets).')
