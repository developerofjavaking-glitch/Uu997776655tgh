/* eslint-env browser */

const STRINGS = {
  en: {
    'nav.control': 'Bot Control',
    'nav.logs': 'Live Logs',
    'nav.commands': 'Commands',
    'nav.privacy': 'Privacy',
    'nav.cta': 'Connect Bot',
    'nav.ctaSwitch': 'Switch Bot',
    'sidebar.workspace': 'Workspace',
    'sidebar.language': 'Interface Language',
    'sidebar.runtime': 'Runtime',
    'runtime.mode': 'Host Mode',
    'runtime.storage': 'Storage',
    'runtime.locales': 'Locales',
    'runtime.image': 'Image Engine',
    'connect.title': 'Host Your Telegram Sticker Bot',
    'connect.subtitle': 'Enter one @BotFather token to host and run your Boom-Stik-Bot instance continuously with auto-reconnect, live web control, and real-time logs.',
    'common.backToControl': 'Back to Bot Control',
    'form.tokenLabel': 'Telegram Bot Token',
    'form.show': 'Show',
    'form.hide': 'Hide',
    'form.verify': 'Verify',
    'form.verifying': 'Verifying...',
    'form.verified': 'Verified',
    'form.tokenHint': 'Only one bot is hosted at a time. Connecting a new token automatically replaces any previous bot.',
    'form.localeLabel': 'Default Bot Language',
    'form.adminLabel': 'Admin Telegram ID (Optional)',
    'form.autoRestartLabel': 'Auto-reconnect watchdog (never close on network hiccups or restarts)',
    'form.syncLabel': 'Register Telegram command menu (/start, /new, /packs, /clear) on launch',
    'form.launch': 'Host & Launch Bot',
    'form.launching': 'Launching Bot...',
    'guide.title': 'How to Get a Bot Token',
    'guide.step1Title': '01. Open @BotFather in Telegram',
    'guide.step1Desc': 'Start a chat with @BotFather and send the /newbot command.',
    'guide.step2Title': '02. Choose a Name and Username',
    'guide.step2Desc': 'Pick any display name and a username ending in "bot" (for example, my_sticker_bot).',
    'guide.step3Title': '03. Paste & Host Here',
    'guide.step3Desc': 'Verify your HTTP API token and click Host & Launch Bot to open live Web Control and logs.',
    'status.running': 'Running',
    'status.reconnecting': 'Reconnecting',
    'status.stopped': 'Stopped',
    'status.error': 'Error',
    'status.idle': 'No Bot',
    'action.openTg': 'Open in Telegram',
    'action.stop': 'Stop',
    'action.start': 'Start',
    'action.restart': 'Restart',
    'action.sync': 'Sync Commands',
    'action.switch': 'Switch Token',
    'action.disconnect': 'Disconnect',
    'confirm.disconnect': 'Stop hosting this bot and remove its saved token from the server?',
    'confirm.yes': 'Yes, Disconnect',
    'confirm.cancel': 'Cancel',
    'metric.updates': 'Updates Handled',
    'metric.packs': 'Created Packs',
    'metric.stickers': 'Stickers Saved',
    'metric.users': 'Telegram Users',
    'settings.title': 'Live Bot Settings',
    'settings.subtitle': 'Applies immediately without downtime',
    'settings.save': 'Save Settings',
    'settings.saved': 'Bot settings saved and applied live.',
    'data.packs': 'Packs',
    'data.users': 'Users',
    'data.colTitle': 'Pack Title',
    'data.colType': 'Type',
    'data.colStickers': 'Stickers',
    'data.colLink': 'Link',
    'data.colUser': 'User',
    'data.colTgId': 'Telegram ID',
    'data.colLang': 'Language',
    'bots.refresh': 'Refresh',
    'logs.title': 'Real-Time Bot Logs',
    'logs.fullTitle': 'Real-Time Server & Bot Log Stream',
    'logs.fullSubtitle': 'Live updates, sticker conversions, polling reconnects, and handler diagnostics streamed directly from the server.',
    'logs.filterUpdates': 'Updates',
    'logs.filterErrors': 'Warn/Err',
    'logs.pause': 'Pause',
    'logs.resume': 'Resume',
    'logs.clear': 'Clear',
    'logs.autoScroll': 'Auto-scroll to latest',
    'logs.expand': 'Open full log view',
    'logs.empty': 'Waiting for bot logs and Telegram updates...',
    'filter.all': 'All',
    'commands.title': 'Built-in Bot Commands & Studio Tools',
    'commands.subtitle': 'Your hosted bot automatically runs the full Boom-Stik-Bot handler pipeline and localized menus.',
    'cmd.new': 'Guided wizard to create regular sticker, custom emoji, or inline packs.',
    'cmd.packs': 'Switch active packs, rename, hide, boost, share co-edit links, or restore packs.',
    'cmd.mosaic': 'Split any image into a multi-tile sticker or emoji mosaic grid.',
    'commands.colCommand': 'Command',
    'commands.colScope': 'Chat Scope',
    'commands.colPurpose': 'Behavior',
    'commands.startDesc': 'Opens the welcome screen, current pack shortcut, and navigation buttons.',
    'commands.clearDesc': 'Prepares and clears background on sent photos for sticker upload.',
    'commands.frameDesc': 'Applies rounded or square frame styles to stickers added to the active pack.',
    'commands.roundDesc': 'Converts video clips into circular video notes or round stickers.',
    'commands.originalDesc': 'Extracts the original file or document from an existing Telegram sticker.',
    'commands.langDesc': 'Lets each Telegram user switch between 17 localized bot languages.',
    'commands.ssDesc': 'Quote-reply any image or sticker in a group to save it directly into the group pack.'
  },
  bn: {
    'nav.control': 'বট কন্ট্রোল',
    'nav.logs': 'লাইভ লগ',
    'nav.commands': 'কমান্ড ও টুলস',
    'nav.privacy': 'প্রাইভেসি',
    'nav.cta': 'বট যুক্ত করুন',
    'nav.ctaSwitch': 'বট পরিবর্তন',
    'sidebar.workspace': 'ওয়ার্কস্পেস',
    'sidebar.language': 'ভাষা নির্বাচন',
    'sidebar.runtime': 'সার্ভার তথ্য',
    'runtime.mode': 'হোস্টিং মোড',
    'runtime.storage': 'ডেটা স্টোরেজ',
    'runtime.locales': 'বটের ভাষা',
    'runtime.image': 'ইমেজ ইঞ্জিন',
    'connect.title': 'একটি টেলিগ্রাম স্টিকার বট হোস্ট করুন',
    'connect.subtitle': 'আপনার @BotFather টোকেন দিন — স্বয়ংক্রিয় রিকানেক্ট, ওয়েব কন্ট্রোল এবং লাইভ লগ সহ আপনার Boom-Stik-Bot সার্বক্ষণিক চালু থাকবে।',
    'common.backToControl': 'বট কন্ট্রোলে ফিরুন',
    'form.tokenLabel': 'টেলিগ্রাম বট টোকেন (Bot Token)',
    'form.show': 'দেখুন',
    'form.hide': 'লুকান',
    'form.verify': 'যাচাই করুন',
    'form.verifying': 'যাচাই হচ্ছে...',
    'form.verified': 'যাচাই সম্পন্ন',
    'form.tokenHint': 'একবারে শুধুমাত্র একটি বট হোস্ট করা যাবে। নতুন টোকেন দিলে আগের বট স্বয়ংক্রিয়ভাবে বদলে যাবে।',
    'form.localeLabel': 'বটের ডিফল্ট ভাষা',
    'form.adminLabel': 'অ্যাডমিন টেলিগ্রাম আইডি (ঐচ্ছিক)',
    'form.autoRestartLabel': 'অটো-রিকানেক্ট ওয়াচডগ (নেটওয়ার্ক সমস্যা বা রিস্টার্টে বট বন্ধ হবে না)',
    'form.syncLabel': 'চালু হওয়ার সাথে সাথে টেলিগ্রাম কমান্ড মেনু (/start, /new, /packs, /clear) সেট করুন',
    'form.launch': 'বট হোস্ট ও চালু করুন',
    'form.launching': 'বট চালু হচ্ছে...',
    'guide.title': 'কীভাবে বট টোকেন পাবেন',
    'guide.step1Title': '০১. টেলিগ্রামে @BotFather খুলুন',
    'guide.step1Desc': '@BotFather-এ গিয়ে /newbot কমান্ড পাঠান।',
    'guide.step2Title': '০২. নাম ও ইউজারনেম দিন',
    'guide.step2Desc': 'বটের একটি নাম দিন এবং শেষে "bot" যুক্ত একটি ইউজারনেম দিন।',
    'guide.step3Title': '০৩. এখানে পেস্ট করে হোস্ট করুন',
    'guide.step3Desc': 'টোকেন যাচাই করে "বট হোস্ট ও চালু করুন" ক্লিক করলেই কন্ট্রোল ও লাইভ লগ চালু হবে।',
    'status.running': 'চালু আছে',
    'status.reconnecting': 'রিকানেক্ট হচ্ছে',
    'status.stopped': 'বন্ধ',
    'status.error': 'ত্রুটি',
    'status.idle': 'বট নেই',
    'action.openTg': 'টেলিগ্রামে খুলুন',
    'action.stop': 'বন্ধ করুন',
    'action.start': 'চালু করুন',
    'action.restart': 'রিস্টার্ট',
    'action.sync': 'কমান্ড সিঙ্ক',
    'action.switch': 'টোকেন পরিবর্তন',
    'action.disconnect': 'সংযোগ বিচ্ছিন্ন',
    'confirm.disconnect': 'এই বটটি বন্ধ করে সার্ভার থেকে সংরক্ষিত টোকেন মুছে ফেলবেন?',
    'confirm.yes': 'হ্যাঁ, মুছুন',
    'confirm.cancel': 'বাতিল',
    'metric.updates': 'মোট আপডেট',
    'metric.packs': 'তৈরি প্যাক',
    'metric.stickers': 'সংরক্ষিত স্টিকার',
    'metric.users': 'ব্যবহারকারী',
    'settings.title': 'লাইভ বট সেটিংস',
    'settings.subtitle': 'বট রিস্টার্ট ছাড়াই সাথে সাথে কার্যকর হয়',
    'settings.save': 'সেটিংস সেভ করুন',
    'settings.saved': 'বটের সেটিংস সফলভাবে আপডেট হয়েছে।',
    'data.packs': 'স্টিকার প্যাক',
    'data.users': 'ব্যবহারকারী',
    'data.colTitle': 'প্যাকের নাম',
    'data.colType': 'ধরন',
    'data.colStickers': 'স্টিকার',
    'data.colLink': 'লিংক',
    'data.colUser': 'নাম',
    'data.colTgId': 'টেলিগ্রাম আইডি',
    'data.colLang': 'ভাষা',
    'bots.refresh': 'রিফ্রেশ',
    'logs.title': 'রিয়েল-টাইম বট লগ',
    'logs.fullTitle': 'রিয়েল-টাইম সার্ভার ও বট লগ স্ট্রিম',
    'logs.fullSubtitle': 'সার্ভার থেকে সরাসরি আসা টেলিগ্রাম আপডেট, স্টিকার প্রক্রিয়াকরণ, রিকানেক্ট ও ত্রুটির লাইভ বিবরণ।',
    'logs.filterUpdates': 'আপডেট',
    'logs.filterErrors': 'সতর্কতা/ত্রুটি',
    'logs.pause': 'বিরতি',
    'logs.resume': 'চালু করুন',
    'logs.clear': 'মুছুন',
    'logs.autoScroll': 'স্বয়ংক্রিয় স্ক্রল',
    'logs.expand': 'বড় স্ক্রিনে দেখুন',
    'logs.empty': 'বটের লগ ও টেলিগ্রাম আপডেটের জন্য অপেক্ষা করা হচ্ছে...',
    'filter.all': 'সব',
    'commands.title': 'বিল্ট-ইন বট কমান্ড ও স্টুডিও টুলস',
    'commands.subtitle': 'এখানে হোস্ট করা বটে সম্পূর্ণ Boom-Stik-Bot ফিচার ও কমান্ড সিস্টেম সক্রিয় থাকে।',
    'cmd.new': 'নতুন স্টিকার প্যাক, কাস্টম ইমোজি বা ইনলাইন প্যাক তৈরির ধাপে ধাপে গাইড।',
    'cmd.packs': 'সক্রিয় প্যাক পরিবর্তন, নাম বদলানো, কো-এডিট লিংক ও রিস্টোর সুবিধা।',
    'cmd.mosaic': 'যেকোনো ছবিকে একাধিক স্টিকার বা ইমোজির মোজাইক গ্রিডে ভাগ করুন।',
    'commands.colCommand': 'কমান্ড',
    'commands.colScope': 'ব্যবহারের ক্ষেত্র',
    'commands.colPurpose': 'কাজ',
    'commands.startDesc': 'ওয়েলকাম ব্যানার, বর্তমান প্যাক শর্টকাট ও মূল মেনু দেখায়।',
    'commands.clearDesc': 'পাঠানো ছবি স্টিকার আপলোডের উপযোগী করে পরিষ্কার করে।',
    'commands.frameDesc': 'সক্রিয় প্যাকের স্টিকারে গোলাকার বা বর্গাকার ফ্রেম যুক্ত করে।',
    'commands.roundDesc': 'ভিডিও ক্লিপকে গোলাকার ভিডিও নোট বা রাউন্ড স্টিকারে রূপান্তর করে।',
    'commands.originalDesc': 'যেকোনো টেলিগ্রাম স্টিকারের আসল ফাইল বা ডকুমেন্ট ডাউনলোড করে।',
    'commands.langDesc': 'ব্যবহারকারীরা ১৭টি ভাষার মধ্যে নিজের পছন্দের ভাষা বেছে নিতে পারেন।',
    'commands.ssDesc': 'গ্রুপে কোনো ছবি বা স্টিকারে রিপ্লাই দিয়ে সরাসরি গ্রুপ প্যাকে যুক্ত করে।'
  }
}

const LOCALE_NAMES = {
  en: 'English (en)',
  ru: 'Русский (ru)',
  uk: 'Українська (uk)',
  es: 'Español (es)',
  de: 'Deutsch (de)',
  fr: 'Français (fr)',
  pt: 'Português (pt)',
  ar: 'العربية (ar)',
  tr: 'Türkçe (tr)',
  id: 'Bahasa Indonesia (id)',
  ja: '日本語 (ja)',
  zh: '中文 (zh)',
  az: 'Azərbaycan (az)',
  be: 'Беларуская (be)',
  hy: 'Հայերեն (hy)',
  kk: 'Қазақша (kk)',
  uz: 'Oʻzbekcha (uz)'
}

const state = {
  lang: (localStorage.getItem('boom_stik_builder_lang') || localStorage.getItem('fstik_builder_lang')) === 'bn' ? 'bn' : 'en',
  view: 'control',
  switchMode: false,
  bot: null,
  data: { counts: { users: 0, packs: 0, stickers: 0 }, recentPacks: [], recentUsers: [] },
  dataTab: 'packs',
  capabilities: null,
  logs: [],
  logFilter: 'all',
  logSearch: '',
  logsPaused: false,
  sseConnected: false,
  eventSource: null
}

const t = (key) => (STRINGS[state.lang] && STRINGS[state.lang][key]) || STRINGS.en[key] || key
const qs = (sel) => document.querySelector(sel)
const qsa = (sel) => Array.from(document.querySelectorAll(sel))

async function apiJson (url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

function setFeedback (sel, message, isError = false) {
  const el = qs(sel)
  if (!el) return
  if (!message) {
    el.className = 'feedback hidden'
    el.textContent = ''
    return
  }
  el.className = `feedback ${isError ? 'is-error' : 'is-ok'}`
  el.textContent = message
}

function populateLocaleSelect (selectId, selectedValue) {
  const select = qs(selectId)
  if (!select) return
  const locales = state.capabilities?.locales?.length ? state.capabilities.locales : ['en']
  if (select.options.length === 0) {
    for (const code of locales) {
      const opt = document.createElement('option')
      opt.value = code
      opt.textContent = LOCALE_NAMES[code] || code
      select.appendChild(opt)
    }
  }
  if (selectedValue && locales.includes(selectedValue)) {
    select.value = selectedValue
  } else if (!select.value) {
    select.value = 'en'
  }
}

function applyTranslations () {
  document.documentElement.lang = state.lang
  qsa('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n')
    el.textContent = t(key)
  })
  qsa('.lang-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-lang') === state.lang)
  })

  const tokenInput = qs('#tokenInput')
  const toggleBtn = qs('#toggleTokenBtn')
  if (tokenInput && toggleBtn) {
    toggleBtn.textContent = tokenInput.type === 'password' ? t('form.show') : t('form.hide')
  }

  const pauseLabel = state.logsPaused ? t('logs.resume') : t('logs.pause')
  if (qs('#pauseLogsBtn')) qs('#pauseLogsBtn').textContent = pauseLabel
  if (qs('#fullPauseLogsBtn')) qs('#fullPauseLogsBtn').textContent = pauseLabel

  updateBreadcrumb()
  renderBotControl()
  renderDataTables()
  renderLogs()
}

function updateBreadcrumb () {
  const map = {
    control: t('nav.control'),
    logs: t('nav.logs'),
    commands: t('nav.commands')
  }
  const trail = qs('#breadcrumbText')
  if (trail) trail.textContent = `${t('sidebar.workspace')} / ${map[state.view] || ''}`
}

function switchView (nextView) {
  state.view = nextView
  qsa('.view').forEach((v) => {
    const active = v.id === `view-${nextView}`
    v.classList.toggle('hidden', !active)
    v.classList.toggle('is-active', active)
  })
  qsa('[data-nav]').forEach((el) => {
    el.classList.toggle('is-active', el.getAttribute('data-nav') === nextView)
  })
  updateBreadcrumb()
  if (nextView === 'control') refreshBotState()
  if (nextView === 'logs') renderLogs()
}

function renderCapabilities () {
  const cap = state.capabilities
  if (!cap) return
  qs('#capStorage').textContent = cap.storage === 'mongodb' ? 'MongoDB' : 'In-Memory'
  qs('#capLocales').textContent = String((cap.locales || []).length)
  qs('#capSharp').textContent = cap.sharp ? 'Sharp' : 'Unavailable'
  qs('#runtimeSummary').textContent = `Single-Bot Host · ${(cap.locales || []).length} locales · ${cap.storage === 'mongodb' ? 'MongoDB' : 'In-Memory'}`

  populateLocaleSelect('#localeSelect', 'en')
  populateLocaleSelect('#ctrlLocaleSelect', state.bot?.defaultLocale || 'en')
}

async function loadCapabilities () {
  try {
    state.capabilities = await apiJson('/api/capabilities')
    renderCapabilities()
  } catch (err) {
    console.warn('Failed to load capabilities:', err.message)
  }
}

function statusMeta (status) {
  if (status === 'running') return { cls: 'state-running', label: t('status.running') }
  if (status === 'reconnecting') return { cls: 'state-reconnecting', label: t('status.reconnecting') }
  if (status === 'error') return { cls: 'state-error', label: t('status.error') }
  return { cls: 'state-stopped', label: t('status.stopped') }
}

function formatStarted (iso) {
  if (!iso) return 'Not active'
  const d = new Date(iso)
  return `Since ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
}

function renderBotControl () {
  const bot = state.bot
  const showConnect = !bot || state.switchMode

  const connectSection = qs('#connectSection')
  const controlSection = qs('#controlSection')
  const cancelSwitchBtn = qs('#cancelSwitchBtn')
  if (connectSection) connectSection.classList.toggle('hidden', !showConnect)
  if (controlSection) controlSection.classList.toggle('hidden', showConnect)
  if (cancelSwitchBtn) cancelSwitchBtn.classList.toggle('hidden', !bot)

  const topActionBtn = qs('#topActionBtn')
  const topBotBadge = qs('#topBotBadge')
  const sideBotState = qs('#sideBotState')

  if (!bot) {
    if (topBotBadge) topBotBadge.textContent = t('status.idle')
    if (sideBotState) sideBotState.textContent = t('status.idle')
    if (topActionBtn) topActionBtn.textContent = t('nav.cta')
    return
  }

  const st = statusMeta(bot.status)
  if (topBotBadge) topBotBadge.textContent = `@${bot.username} · ${st.label}`
  if (sideBotState) sideBotState.textContent = st.label
  if (topActionBtn) topActionBtn.textContent = t('nav.ctaSwitch')

  qs('#ctrlBotName').textContent = bot.firstName
  const tag = qs('#ctrlStatusTag')
  tag.className = `state-tag ${st.cls}`
  tag.textContent = st.label

  const tgLink = qs('#ctrlBotLink')
  tgLink.href = bot.telegramUrl
  tgLink.textContent = `@${bot.username}`
  qs('#ctrlOpenTg').href = bot.telegramUrl
  qs('#ctrlBotId').textContent = `ID: ${bot.id}`
  qs('#ctrlMaskedToken').textContent = bot.maskedToken
  qs('#ctrlUptime').textContent = formatStarted(bot.startedAt)

  const errEl = qs('#ctrlErrorBanner')
  if (bot.lastError && bot.status !== 'running') {
    errEl.textContent = bot.lastError
    errEl.classList.remove('hidden')
  } else {
    errEl.classList.add('hidden')
    errEl.textContent = ''
  }

  const toggleBtn = qs('#ctrlToggleRunBtn')
  toggleBtn.textContent = bot.status === 'running' || bot.status === 'reconnecting'
    ? t('action.stop')
    : t('action.start')

  qs('#metricUpdates').textContent = String(bot.updatesCount || 0)
  qs('#metricPacks').textContent = String(state.data?.counts?.packs || 0)
  qs('#metricStickers').textContent = String(state.data?.counts?.stickers || 0)
  qs('#metricUsers').textContent = String(state.data?.counts?.users || 0)

  populateLocaleSelect('#ctrlLocaleSelect', bot.defaultLocale)
  const adminInput = qs('#ctrlAdminInput')
  if (adminInput && document.activeElement !== adminInput) {
    adminInput.value = bot.adminId ? String(bot.adminId) : ''
  }
  const autoRestartBox = qs('#ctrlAutoRestart')
  if (autoRestartBox) autoRestartBox.checked = bot.autoRestart !== false
}

function renderDataTables () {
  const packsBody = qs('#packsTableBody')
  const usersBody = qs('#usersTableBody')
  const packsWrap = qs('#packsDataWrap')
  const usersWrap = qs('#usersDataWrap')
  if (!packsBody || !usersBody) return

  packsWrap.classList.toggle('hidden', state.dataTab !== 'packs')
  usersWrap.classList.toggle('hidden', state.dataTab !== 'users')

  packsBody.textContent = ''
  const packs = state.data?.recentPacks || []
  if (packs.length === 0) {
    const tr = document.createElement('tr')
    const td = document.createElement('td')
    td.colSpan = 4
    td.textContent = state.lang === 'bn' ? 'এখনো কোনো প্যাক তৈরি হয়নি।' : 'No packs created yet. Send /new to your bot in Telegram.'
    tr.appendChild(td)
    packsBody.appendChild(tr)
  } else {
    for (const pack of packs) {
      const tr = document.createElement('tr')
      const tdTitle = document.createElement('td')
      tdTitle.textContent = pack.title || pack.name

      const tdType = document.createElement('td')
      tdType.className = 'font-mono'
      tdType.textContent = pack.packType === 'custom_emoji' ? 'emoji' : pack.packType

      const tdCount = document.createElement('td')
      tdCount.className = 'num font-mono tabular-nums'
      tdCount.textContent = String(pack.stickersCount || 0)

      const tdLink = document.createElement('td')
      tdLink.className = 'actions-col'
      if (pack.url) {
        const a = document.createElement('a')
        a.href = pack.url
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        a.className = 'text-btn'
        a.textContent = 'Telegram'
        tdLink.appendChild(a)
      } else {
        tdLink.textContent = 'Inline'
      }

      tr.append(tdTitle, tdType, tdCount, tdLink)
      packsBody.appendChild(tr)
    }
  }

  usersBody.textContent = ''
  const users = state.data?.recentUsers || []
  if (users.length === 0) {
    const tr = document.createElement('tr')
    const td = document.createElement('td')
    td.colSpan = 3
    td.textContent = state.lang === 'bn' ? 'এখনো কোনো ব্যবহারকারী পাওয়া যায়নি।' : 'No Telegram users recorded yet.'
    tr.appendChild(td)
    usersBody.appendChild(tr)
  } else {
    for (const user of users) {
      const tr = document.createElement('tr')
      const tdName = document.createElement('td')
      tdName.textContent = user.username ? `${user.name} (@${user.username})` : user.name

      const tdId = document.createElement('td')
      tdId.className = 'font-mono tabular-nums'
      tdId.textContent = String(user.telegramId)

      const tdLang = document.createElement('td')
      tdLang.className = 'font-mono'
      tdLang.textContent = user.locale || 'en'

      tr.append(tdName, tdId, tdLang)
      usersBody.appendChild(tr)
    }
  }
}

function matchesLogFilter (entry) {
  if (state.logFilter === 'update' && entry.level !== 'update') return false
  if (state.logFilter === 'warn' && entry.level !== 'warn' && entry.level !== 'error') return false
  const q = state.logSearch.trim().toLowerCase()
  if (q) {
    const hay = `${entry.scope || ''} ${entry.message || ''} ${entry.level || ''}`.toLowerCase()
    if (!hay.includes(q)) return false
  }
  return true
}

function buildLogRow (entry) {
  const row = document.createElement('div')
  row.className = 'log-line'

  const ts = document.createElement('span')
  ts.className = 'log-ts tabular-nums'
  ts.textContent = entry.ts ? new Date(entry.ts).toLocaleTimeString([], { hour12: false }) : ''

  const lvl = document.createElement('span')
  const levelName = (entry.level || 'info').toLowerCase()
  lvl.className = `log-lvl lvl-${levelName}`
  lvl.textContent = levelName.toUpperCase()

  const scope = document.createElement('span')
  scope.className = 'log-scope'
  scope.textContent = `[${entry.scope || 'app'}]`

  const msg = document.createElement('span')
  msg.className = 'log-msg'
  msg.textContent = entry.message || ''

  row.append(ts, lvl, scope, msg)
  return row
}

function renderLogContainer (container, entries) {
  if (!container) return
  container.textContent = ''
  if (entries.length === 0) {
    const empty = document.createElement('div')
    empty.className = 'log-empty'
    empty.textContent = t('logs.empty')
    container.appendChild(empty)
    return
  }
  const frag = document.createDocumentFragment()
  for (const entry of entries) {
    frag.appendChild(buildLogRow(entry))
  }
  container.appendChild(frag)
  if (qs('#autoScrollCheck')?.checked !== false) {
    container.scrollTop = container.scrollHeight
  }
}

function renderLogs () {
  const countEl = qs('#sideLogsCount')
  if (countEl) countEl.textContent = String(state.logs.length)

  const filtered = state.logs.filter(matchesLogFilter)
  renderLogContainer(qs('#inlineLogConsole'), filtered.slice(-150))
  if (state.view === 'logs') {
    renderLogContainer(qs('#fullLogConsole'), filtered)
  }
}

function appendLogEntry (entry) {
  state.logs.push(entry)
  if (state.logs.length > 350) {
    state.logs.splice(0, state.logs.length - 350)
  }
  if (state.logsPaused) return

  const countEl = qs('#sideLogsCount')
  if (countEl) countEl.textContent = String(state.logs.length)

  if (!matchesLogFilter(entry)) return
  const shouldScroll = qs('#autoScrollCheck')?.checked !== false

  const targets = [qs('#inlineLogConsole')]
  if (state.view === 'logs') targets.push(qs('#fullLogConsole'))

  for (const el of targets) {
    if (!el) continue
    const empty = el.querySelector('.log-empty')
    if (empty) empty.remove()
    el.appendChild(buildLogRow(entry))
    while (el.children.length > 200) el.firstChild.remove()
    if (shouldScroll) el.scrollTop = el.scrollHeight
  }
}

function setSseIndicator (connected) {
  state.sseConnected = connected
  const dot = qs('#sseStatusDot')
  if (!dot) return
  dot.textContent = connected ? 'Live SSE' : 'Reconnecting...'
  dot.classList.toggle('is-offline', !connected)
}

function connectLogStream () {
  if (state.eventSource) {
    state.eventSource.close()
  }
  const es = new EventSource('/api/logs/stream')
  state.eventSource = es

  es.addEventListener('open', () => setSseIndicator(true))

  es.addEventListener('init', (e) => {
    setSseIndicator(true)
    try {
      const payload = JSON.parse(e.data)
      if (Array.isArray(payload.logs)) {
        state.logs = payload.logs
        renderLogs()
      }
      if (payload.bot !== undefined) {
        state.bot = payload.bot
        renderBotControl()
      }
    } catch (_) {}
  })

  es.addEventListener('log', (e) => {
    try {
      const entry = JSON.parse(e.data)
      appendLogEntry(entry)
      if (entry.level === 'update') {
        refreshBotDataOnly()
      }
    } catch (_) {}
  })

  es.addEventListener('cleared', () => {
    state.logs = []
    renderLogs()
  })

  es.addEventListener('status', (e) => {
    try {
      state.bot = JSON.parse(e.data)
      renderBotControl()
    } catch (_) {}
  })

  es.addEventListener('error', () => {
    setSseIndicator(false)
  })
}

async function refreshBotState () {
  try {
    const res = await apiJson('/api/bot')
    state.bot = res.bot || null
    if (res.data) state.data = res.data
    renderBotControl()
    renderDataTables()
  } catch (err) {
    console.warn('Failed to fetch bot status:', err.message)
  }
}

let dataRefreshTimer = null
function refreshBotDataOnly () {
  if (dataRefreshTimer) return
  dataRefreshTimer = setTimeout(async () => {
    dataRefreshTimer = null
    try {
      state.data = await apiJson('/api/bot/data')
      renderBotControl()
      renderDataTables()
    } catch (_) {}
  }, 800)
}

function showVerifyPreview (bot) {
  const box = qs('#verifyPreview')
  const nameEl = qs('#previewName')
  const metaEl = qs('#previewMeta')
  if (!box || !nameEl || !metaEl) return
  nameEl.textContent = `${bot.first_name} (@${bot.username})`
  const caps = [
    `ID: ${bot.id}`,
    bot.supports_inline_queries ? 'Inline enabled' : 'Inline off',
    bot.can_join_groups ? 'Groups enabled' : 'Private only'
  ]
  metaEl.textContent = caps.join(' · ')
  box.classList.remove('hidden')
}

async function handleVerify () {
  const token = qs('#tokenInput').value.trim()
  const btn = qs('#verifyBtn')
  setFeedback('#formFeedback', '')
  qs('#verifyPreview').classList.add('hidden')

  if (!token) {
    setFeedback('#formFeedback', state.lang === 'bn' ? 'দয়া করে প্রথমে একটি বট টোকেন দিন।' : 'Please enter a bot token first.', true)
    return
  }

  btn.disabled = true
  btn.textContent = t('form.verifying')
  try {
    const res = await apiJson('/api/bot/verify', {
      method: 'POST',
      body: JSON.stringify({ token })
    })
    showVerifyPreview(res.bot)
  } catch (err) {
    setFeedback('#formFeedback', err.message, true)
  } finally {
    btn.disabled = false
    btn.textContent = t('form.verify')
  }
}

async function handleCreateSubmit (e) {
  e.preventDefault()
  const token = qs('#tokenInput').value.trim()
  const defaultLocale = qs('#localeSelect').value || 'en'
  const adminId = qs('#adminIdInput').value.trim()
  const syncCommands = qs('#syncCommandsInput').checked
  const autoRestart = qs('#autoRestartInput').checked
  const submitBtn = qs('#launchSubmitBtn')

  setFeedback('#formFeedback', '')

  if (!token) {
    setFeedback('#formFeedback', state.lang === 'bn' ? 'বট চালু করতে একটি বৈধ টোকেন দিন।' : 'Enter a valid BotFather token to launch.', true)
    return
  }

  submitBtn.disabled = true
  submitBtn.textContent = t('form.launching')

  try {
    const res = await apiJson('/api/bot', {
      method: 'POST',
      body: JSON.stringify({ token, defaultLocale, adminId, syncCommands, autoRestart })
    })
    state.bot = res.bot
    state.switchMode = false
    qs('#tokenInput').value = ''
    qs('#verifyPreview').classList.add('hidden')
    await refreshBotState()
  } catch (err) {
    setFeedback('#formFeedback', err.message, true)
  } finally {
    submitBtn.disabled = false
    submitBtn.textContent = t('form.launch')
  }
}

async function handleControlAction (endpoint, btn, successMsg = '') {
  if (btn) btn.disabled = true
  setFeedback('#ctrlFeedback', '')
  try {
    const res = await apiJson(endpoint, { method: 'POST' })
    if (res.bot) state.bot = res.bot
    await refreshBotState()
    if (successMsg) setFeedback('#ctrlFeedback', successMsg, false)
  } catch (err) {
    setFeedback('#ctrlFeedback', err.message, true)
  } finally {
    if (btn) btn.disabled = false
  }
}

async function handleSaveSettings (e) {
  e.preventDefault()
  const btn = qs('#saveSettingsBtn')
  const defaultLocale = qs('#ctrlLocaleSelect').value
  const adminId = qs('#ctrlAdminInput').value.trim()
  const autoRestart = qs('#ctrlAutoRestart').checked

  btn.disabled = true
  setFeedback('#settingsFeedback', '')
  try {
    const res = await apiJson('/api/bot', {
      method: 'PATCH',
      body: JSON.stringify({ defaultLocale, adminId, autoRestart })
    })
    state.bot = res.bot
    renderBotControl()
    setFeedback('#settingsFeedback', t('settings.saved'), false)
  } catch (err) {
    setFeedback('#settingsFeedback', err.message, true)
  } finally {
    btn.disabled = false
  }
}

async function handleClearLogs () {
  try {
    await apiJson('/api/logs', { method: 'DELETE' })
    state.logs = []
    renderLogs()
  } catch (err) {
    console.error(err)
  }
}

function togglePauseLogs () {
  state.logsPaused = !state.logsPaused
  applyTranslations()
  if (!state.logsPaused) renderLogs()
}

function bindEvents () {
  qsa('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const target = el.getAttribute('data-nav')
      if (!target) return
      e.preventDefault()
      switchView(target)
    })
  })

  qs('#topActionBtn').addEventListener('click', () => {
    switchView('control')
    if (state.bot) {
      state.switchMode = true
      renderBotControl()
    }
    qs('#tokenInput')?.focus()
  })

  qs('#cancelSwitchBtn').addEventListener('click', () => {
    state.switchMode = false
    renderBotControl()
  })

  qs('#ctrlSwitchBtn').addEventListener('click', () => {
    state.switchMode = true
    renderBotControl()
    qs('#tokenInput')?.focus()
  })

  qsa('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.getAttribute('data-lang') === 'bn' ? 'bn' : 'en'
      localStorage.setItem('boom_stik_builder_lang', state.lang)
      applyTranslations()
    })
  })

  qs('#toggleTokenBtn').addEventListener('click', () => {
    const input = qs('#tokenInput')
    input.type = input.type === 'password' ? 'text' : 'password'
    applyTranslations()
  })

  qs('#verifyBtn').addEventListener('click', handleVerify)
  qs('#createBotForm').addEventListener('submit', handleCreateSubmit)
  qs('#settingsForm').addEventListener('submit', handleSaveSettings)

  qs('#ctrlToggleRunBtn').addEventListener('click', () => {
    const isActive = state.bot && (state.bot.status === 'running' || state.bot.status === 'reconnecting')
    handleControlAction(isActive ? '/api/bot/stop' : '/api/bot/start', qs('#ctrlToggleRunBtn'))
  })

  qs('#ctrlRestartBtn').addEventListener('click', () => {
    handleControlAction('/api/bot/restart', qs('#ctrlRestartBtn'))
  })

  qs('#ctrlSyncBtn').addEventListener('click', () => {
    const msg = state.lang === 'bn' ? 'টেলিগ্রাম কমান্ড মেনু সিঙ্ক সম্পন্ন হয়েছে।' : 'Telegram bot command menu synced.'
    handleControlAction('/api/bot/sync-commands', qs('#ctrlSyncBtn'), msg)
  })

  qs('#ctrlDisconnectBtn').addEventListener('click', () => {
    qs('#disconnectConfirmBar').classList.remove('hidden')
  })
  qs('#confirmDisconnectNo').addEventListener('click', () => {
    qs('#disconnectConfirmBar').classList.add('hidden')
  })
  qs('#confirmDisconnectYes').addEventListener('click', async () => {
    const yesBtn = qs('#confirmDisconnectYes')
    yesBtn.disabled = true
    try {
      await apiJson('/api/bot', { method: 'DELETE' })
      qs('#disconnectConfirmBar').classList.add('hidden')
      state.bot = null
      state.switchMode = false
      await refreshBotState()
    } catch (err) {
      setFeedback('#ctrlFeedback', err.message, true)
    } finally {
      yesBtn.disabled = false
    }
  })

  qsa('[data-datatab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.dataTab = btn.getAttribute('data-datatab') || 'packs'
      qsa('[data-datatab]').forEach((b) => b.classList.toggle('is-active', b === btn))
      renderDataTables()
    })
  })

  qs('#refreshDataBtn').addEventListener('click', refreshBotState)

  qsa('[data-logfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.logFilter = btn.getAttribute('data-logfilter') || 'all'
      qsa('[data-logfilter]').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-logfilter') === state.logFilter)
      })
      renderLogs()
    })
  })

  qs('#logSearchInput').addEventListener('input', (e) => {
    state.logSearch = e.target.value || ''
    renderLogs()
  })

  qs('#pauseLogsBtn').addEventListener('click', togglePauseLogs)
  qs('#fullPauseLogsBtn').addEventListener('click', togglePauseLogs)
  qs('#clearLogsBtn').addEventListener('click', handleClearLogs)
  qs('#fullClearLogsBtn').addEventListener('click', handleClearLogs)
  qs('#openFullLogsBtn').addEventListener('click', () => switchView('logs'))
}

async function init () {
  bindEvents()
  applyTranslations()
  connectLogStream()
  await Promise.all([loadCapabilities(), refreshBotState()])
}

init()
