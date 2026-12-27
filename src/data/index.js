// Combined data barrel assembling feature JSON files under src/data/.
// Edit individual feature JSON files directly — never duplicate shared site fields.

import site from './site.json'
import desktop from './desktop.json'
import about from './about.json'
import notificationsData from './notifications.json'
import safari from './safari.json'
import projects from './projects.json'
import terminal from './terminal.json'
import notes from './notes.json'
import music from './music.json'
import reminders from './reminders.json'
import mail from './mail.json'
import trash from './trash.json'

const profileData = {
  site,
  wallpapers: desktop.wallpapers,
  desktopIcons: desktop.desktopIcons,
  finderResumeToast: desktop.finderResumeToast,
  aboutSpecs: about.aboutSpecs,
  appAbout: about.appAbout,
  gymSplit: notificationsData.gymSplit,
  notifications: notificationsData.notifications,
  nowReading: notificationsData.nowReading,
  safari,
  projects,
  terminal,
  notes,
  music,
  reminders,
  mail,
  trash,
  easterEggs: desktop.easterEggs,
}

export {
  site,
  desktop,
  about,
  notificationsData,
  safari,
  projects,
  terminal,
  notes,
  music,
  reminders,
  mail,
  trash,
}

export default profileData
