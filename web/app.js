/* eslint-env browser */

const STRINGS = {
  en: {
    'nav.control': 'Bot Control',
    'nav.studio': 'Studio & Media',
    'nav.logs': 'Live Logs',
    'nav.commands': 'Commands',
    'nav.privacy': 'Privacy',
    'nav.cta': 'Connect Bot',
    'nav.ctaSwitch': 'Switch Bot',
    'sidebar.workspace': 'Workspace',
    'sidebar.appearance': 'Appearance',
    'sidebar.language': 'Language',
    'sidebar.runtime': 'Runtime',
    'theme.light': 'Light',
    'theme.dark': 'Dark',
    'runtime.mode': 'Host Mode',
    'runtime.video': 'Video Engine',
    'runtime.storage': 'Storage',
    'runtime.locales': 'Locales',
    'runtime.image': 'Image Engine',
    'connect.title': 'Host Your Telegram Sticker Bot',
    'connect.subtitle': 'Enter your @BotFather HTTP token to run Boom-Stik-Bot with VP9 video sticker encoding, mosaic splitting, auto-reconnect, and real-time logs.',
    'common.backToControl': 'Back to Bot Control',
    'form.tokenLabel': 'Telegram Bot Token',
    'form.show': 'Show',
    'form.hide': 'Hide',
    'form.verify': 'Verify',
    'form.verifying': 'Verifying...',
    'form.verified': 'Verified',
    'form.tokenHint': 'Only one bot is hosted at a time. Connecting a new token automatically replaces the active instance.',
    'form.localeLabel': 'Default Bot Language',
    'form.adminLabel': 'Admin Telegram ID (Optional)',
    'form.autoRestartLabel': 'Auto-reconnect watchdog (resume automatically on network drops)',
    'form.syncLabel': 'Register Telegram command menu (/start, /new, /packs, /clear) on launch',
    'form.launch': 'Host & Launch Bot',
    'form.launching': 'Launching Bot...',
    'guide.title': 'Quick Setup via @BotFather',
    'guide.step1Title': '01. Open @BotFather in Telegram',
    'guide.step1Desc': 'Start a chat with @BotFather and send /newbot (or copy an existing token via /mybots).',
    'guide.step2Title': '02. Verify Token Capabilities',
    'guide.step2Desc': 'Click Verify to confirm inline queries, group access, and bot username before launching.',
    'guide.step3Title': '03. Launch & Monitor Live',
    'guide.step3Desc': 'Send any photo, GIF, MP4, WebP, or TGS sticker to your bot and watch live conversion telemetry.',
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
    'studio.title': 'Media Pipeline & Visual Studio',
    'studio.subtitle': 'Inspect the live FFmpeg VP9 + Sharp conversion architecture, animated GIF feature demos, and compiled Telegram bot menu banners.',
    'studio.pipelineTitle': '4-Stage Sticker Conversion Architecture',
    'studio.demoPipelineTitle': 'Video, GIF & Animated WebP Transcoder',
    'studio.demoPipelineDesc': 'Auto-sniffs MP4, WebM, GIF, APNG, and multi-frame WebP inputs, preserves alpha transparency, applies EXIF orientation, and caps clips at 2.88s under Telegram size limits.',
    'studio.demoToolsTitle': 'Mosaic Splitter & Round Video Studio',
    'studio.demoToolsDesc': 'Splits portrait or landscape photos cleanly into 100x100 custom emoji grids with auto-orient correction, and renders rounded alpha frames or 384px H.264 circular video notes.',
    'studio.bannersTitle': 'Compiled Telegram Menu Banners',
    'studio.bannersSubtitle': 'Cached by file mtime and served directly to Telegram chats via file_id',
    'commands.title': 'Built-in Bot Commands & Studio Tools',
    'commands.subtitle': 'Your hosted bot runs the complete Boom-Stik-Bot pipeline across regular stickers, video stickers, custom emoji, and group packs.',
    'cmd.new': 'Guided wizard to create regular sticker, custom emoji, or inline packs.',
    'cmd.packs': 'Switch active packs, rename, hide, boost, share co-edit links, or restore packs.',
    'cmd.mosaic': 'Split any EXIF-oriented image into a multi-tile custom emoji mosaic grid.',
    'commands.colCommand': 'Command',
    'commands.colScope': 'Chat Scope',
    'commands.colPurpose': 'Behavior',
    'commands.startDesc': 'Opens the welcome banner, active pack shortcut, and navigation buttons.',
    'commands.clearDesc': 'Prepares and clears background on sent photos when Redis removebg worker is attached.',
    'commands.frameDesc': 'Applies square, lite, medium, rounded, or circle mask styles to stickers in the active pack.',
    'commands.roundDesc': 'Converts video clips, GIFs, or animated WebP into 384px circular H.264 video notes.',
    'commands.originalDesc': 'Extracts the original source file or document from an existing Telegram sticker.',
    'commands.catalogDesc': 'Browse and publish community sticker packs in the public catalog.',
    'commands.langDesc': 'Lets each Telegram user switch between 17 localized bot languages.',
    'commands.donateDesc': 'Purchase pack boost credits using Telegram Stars.',
    'commands.ssDesc': 'Quote-reply any image, GIF, video, or sticker in a group to save it into the group pack.'
  },
  bn: {
    'nav.control': 'বট কন্ট্রোল',
    'nav.studio': 'স্টুডিও ও মিডিয়া',
    'nav.logs': 'লাইভ লগ',
    'nav.commands': 'কমান্ড ও টুলস',
    'nav.privacy': 'প্রাইভেসি',
    'nav.cta': 'বট যুক্ত করুন',
    'nav.ctaSwitch': 'বট পরিবর্তন',
    'sidebar.workspace': 'ওয়ার্কস্পেস',
    'sidebar.appearance': 'থিম মোড',
    'sidebar.language': 'ভাষা',
    'sidebar.runtime': 'সার্ভার তথ্য',
    'theme.light': 'লাইট',
    'theme.dark': 'ডার্ক',
    'runtime.mode': 'হোস্টিং মোড',
    'runtime.video': 'ভিডিও ইঞ্জিন',
    'runtime.storage': 'ডেটা স্টোরেজ',
    'runtime.locales': 'বটের ভাষা',
    'runtime.image': 'ইমেজ ইঞ্জিন',
    'connect.title': 'আপনার টেলিগ্রাম স্টিকার বট হোস্ট করুন',
    'connect.subtitle': 'আপনার @BotFather টোকেন দিন — VP9 ভিডিও স্টিকার কনভার্সন, মোজাইক স্প্লিটিং, অটো-রিকানেক্ট এবং লাইভ লগ সহ আপনার বট চালু থাকবে।',
    'common.backToControl': 'বট কন্ট্রোলে ফিরুন',
    'form.tokenLabel': 'টেলিগ্রাম বট টোকেন (Bot Token)',
    'form.show': 'দেখুন',
    'form.hide': 'লুকান',
    'form.verify': 'যাচাই করুন',
    'form.verifying': 'যাচাই হচ্ছে...',
    'form.verified': 'যাচাই সম্পন্ন',
    'form.tokenHint': 'একবারে একটি বট হোস্ট করা যাবে। নতুন টোকেন দিলে আগের বটটি স্বয়ংক্রিয়ভাবে বদলে যাবে।',
    'form.localeLabel': 'বটের ডিফল্ট ভাষা',
    'form.adminLabel': 'অ্যাডমিন টেলিগ্রাম আইডি (ঐচ্ছিক)',
    'form.autoRestartLabel': 'অটো-রিকানেক্ট ওয়াচডগ (নেটওয়ার্ক সমস্যায় বট বন্ধ হবে না)',
    'form.syncLabel': 'চালু হওয়ার সাথে সাথে টেলিগ্রাম কমান্ড মেনু (/start, /new, /packs, /clear) সেট করুন',
    'form.launch': 'বট হোস্ট ও চালু করুন',
    'form.launching': 'বট চালু হচ্ছে...',
    'guide.title': '@BotFather থেকে দ্রুত সেটআপ',
    'guide.step1Title': '০১. টেলিগ্রামে @BotFather খুলুন',
    'guide.step1Desc': '@BotFather-এ /newbot পাঠিয়ে নতুন বট তৈরি করুন অথবা /mybots থেকে টোকেন নিন।',
    'guide.step2Title': '০২. টোকেনের তথ্য যাচাই করুন',
    'guide.step2Desc': 'Verify বাটনে ক্লিক করে ইউজারনেম, ইনলাইন ও গ্রুপ সক্ষমতা নিশ্চিত করুন।',
    'guide.step3Title': '০৩. চালু করে লাইভ মনিটর করুন',
    'guide.step3Desc': 'যেকোনো ছবি, GIF, MP4, WebP বা TGS স্টিকার পাঠিয়ে লাইভ কনভার্সন দেখুন।',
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
    'studio.title': 'মিডিয়া পাইপলাইন ও ভিজ্যুয়াল স্টুডিও',
    'studio.subtitle': 'FFmpeg VP9 + Sharp কনভার্সন আর্কিটেকচার, অ্যানিমেটেড GIF ডেমো এবং টেলিগ্রাম বট মেনু ব্যানার দেখুন।',
    'studio.pipelineTitle': '৪-ধাপের স্টিকার কনভার্সন আর্কিটেকচার',
    'studio.demoPipelineTitle': 'ভিডিও, GIF ও অ্যানিমেটেড WebP ট্রান্সকোডার',
    'studio.demoPipelineDesc': 'MP4, WebM, GIF, APNG এবং অ্যানিমেটেড WebP স্বয়ংক্রিয়ভাবে শনাক্ত করে আলফা ট্রান্সপারেন্সি ও সঠিক EXIF অরিয়েন্টেশনসহ ২.৮৮ সেকেন্ডের মধ্যে প্রস্তুত করে।',
    'studio.demoToolsTitle': 'মোজাইক স্প্লিটার ও রাউন্ড ভিডিও স্টুডিও',
    'studio.demoToolsDesc': 'যেকোনো ছবিকে ১০০×১০০ কাস্টম ইমোজি গ্রিডে ভাগ করে এবং রাউন্ডেড ফ্রেম বা ৩৮৪ পিক্সেলের গোলাকার ভিডিও নোটে রূপান্তর করে।',
    'studio.bannersTitle': 'কম্পাইল করা টেলিগ্রাম মেনু ব্যানারসমূহ',
    'studio.bannersSubtitle': 'mtime অনুযায়ী ক্যাশ হয়ে টেলিগ্রামে দ্রুত পাঠানো হয়',
    'commands.title': 'বিল্ট-ইন বট কমান্ড ও স্টুডিও টুলস',
    'commands.subtitle': 'এখানে হোস্ট করা বটে সম্পূর্ণ স্টিকার, ভিডিও, ইমোজি ও গ্রুপ প্যাক সিস্টেম সক্রিয় থাকে।',
    'cmd.new': 'নতুন স্টিকার প্যাক, কাস্টম ইমোজি বা ইনলাইন প্যাক তৈরির ধাপে ধাপে গাইড।',
    'cmd.packs': 'সক্রিয় প্যাক পরিবর্তন, নাম বদলানো, কো-এডিট লিংক ও রিস্টোর সুবিধা।',
    'cmd.mosaic': 'যেকোনো ছবিকে একাধিক কাস্টম ইমোজির মোজাইক গ্রিডে ভাগ করুন।',
    'commands.colCommand': 'কমান্ড',
    'commands.colScope': 'ব্যবহারের ক্ষেত্র',
    'commands.colPurpose': 'কাজ',
    'commands.startDesc': 'ওয়েলকাম ব্যানার, বর্তমান প্যাক শর্টকাট ও মূল মেনু দেখায়।',
    'commands.clearDesc': 'Redis removebg ওয়ার্কার যুক্ত থাকলে ছবির ব্যাকগ্রাউন্ড পরিষ্কার করে।',
    'commands.frameDesc': 'সক্রিয় প্যাকের স্টিকারে গোলাকার, রাউন্ডেড বা বর্গাকার ফ্রেম যুক্ত করে।',
    'commands.roundDesc': 'ভিডিও, GIF বা অ্যানিমেটেড WebP-কে ৩৮৪ পিক্সেলের গোলাকার ভিডিও নোটে রূপান্তর করে।',
    'commands.originalDesc': 'যেকোনো টেলিগ্রাম স্টিকারের আসল ফাইল বা ডকুমেন্ট ডাউনলোড করে।',
    'commands.catalogDesc': 'পাবলিক ক্যাটালগে অন্যান্য স্টিকার প্যাক দেখুন ও প্রকাশ করুন।',
    'commands.langDesc': 'ব্যবহারকারীরা ১৭টি ভাষার মধ্যে নিজের পছন্দের ভাষা বেছে নিতে পারেন।',
    'commands.donateDesc': 'Telegram Stars দিয়ে প্যাক বুস্ট ক্রেডিট সংগ্রহ করুন।',
    'commands.ssDesc': 'গ্রুপে কোনো ছবি, GIF, ভিডিও বা স্টিকারে রিপ্লাই দিয়ে সরাসরি গ্রুপ প্যাকে যুক্ত করে।'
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

const storedTheme = localStorage.getItem('boom_stik_theme')
const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches

const state = {
  lang: (localStorage.getItem('boom_stik_builder_lang') || localStorage.getItem('fstik_builder_lang')) === 'bn' ? 'bn' : 'en',
  theme: storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : (prefersDark ? 'dark' : 'light'),
  view: 'control',
  switchMode: false,
  bot: null,
  data: { counts: { users: 0, packs: 0, stickers: 0 }, recentPacks: [], recentUsers: [] },
  dataTab: 'packs',
  capabilities: null,
  banners: [],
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

function applyTheme () {
  document.documentElement.setAttribute('data-theme', state.theme)
  qsa('[data-theme-choice]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-theme-choice') === state.theme)
  })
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
  qsa('[data-lang]').forEach((btn) => {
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
    studio: t('nav.studio'),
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
  if (nextView === 'studio' && state.banners.length === 0) loadBanners()
  if (nextView === 'logs') renderLogs()
}

function renderCapabilities () {
  const cap = state.capabilities
  if (!cap) return
  qs('#capStorage').textContent = cap.storage === 'mongodb' ? 'MongoDB' : 'In-Memory'
  qs('#capLocales').textContent = String((cap.locales || []).length)
  qs('#capSharp').textContent = cap.sharp ? 'Sharp EXIF' : 'Unavailable'
  qs('#capFfmpeg').textContent = cap.ffmpeg ? (cap.redisQueues ? 'Redis + VP9' : 'FFmpeg VP9') : 'Unavailable'
  if (qs('#sideBannersCount') && typeof cap.bannersCount === 'number') {
    qs('#sideBannersCount').textContent = String(cap.bannersCount)
  }
  qs('#runtimeSummary').textContent = `Single-Bot Host · ${cap.ffmpeg ? 'FFmpeg VP9' : 'Static'} · ${(cap.locales || []).length} locales · ${cap.storage === 'mongodb' ? 'MongoDB' : 'In-Memory'}`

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

function renderBanners () {
  const grid = qs('#bannersGrid')
  const countEl = qs('#bannersCountLabel')
  if (!grid) return
  if (countEl) countEl.textContent = `${state.banners.length} PNG assets`

  grid.textContent = ''
  for (const banner of state.banners) {
    const card = document.createElement('div')
    card.className = 'banner-tile'

    const imgWrap = document.createElement('div')
    imgWrap.className = 'banner-tile-img'
    const img = document.createElement('img')
    img.src = banner.url
    img.alt = `${banner.id} Telegram bot banner`
    img.loading = 'lazy'
    imgWrap.appendChild(img)

    const meta = document.createElement('div')
    meta.className = 'banner-tile-meta'
    const name = document.createElement('span')
    name.className = 'banner-tile-name font-mono'
    name.textContent = `${banner.id}.png`
    const size = document.createElement('span')
    size.className = 'banner-tile-size font-mono tabular-nums'
    size.textContent = `${Math.round((banner.sizeBytes || 0) / 1024)} KB`
    meta.append(name, size)

    card.append(imgWrap, meta)
    grid.appendChild(card)
  }
}

async function loadBanners () {
  try {
    const res = await apiJson('/api/banners')
    state.banners = Array.isArray(res.banners) ? res.banners : []
    renderBanners()
  } catch (err) {
    console.warn('Failed to load banners:', err.message)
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
  const sideBotState = qs('#sideBotState')

  if (!bot) {
    if (sideBotState) sideBotState.textContent = t('status.idle')
    if (topActionBtn) topActionBtn.textContent = t('nav.cta')
    return
  }

  const st = statusMeta(bot.status)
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

  qsa('[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.theme = btn.getAttribute('data-theme-choice') === 'dark' ? 'dark' : 'light'
      localStorage.setItem('boom_stik_theme', state.theme)
      applyTheme()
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

  qsa('[data-lang]').forEach((btn) => {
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
  applyTheme()
  bindEvents()
  applyTranslations()
  connectLogStream()
  await Promise.all([loadCapabilities(), refreshBotState(), loadBanners()])
}

init()
