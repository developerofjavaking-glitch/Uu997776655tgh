/* eslint-env browser */

const STRINGS = {
  en: {
    'nav.create': 'Create Bot',
    'nav.bots': 'Active Bots',
    'nav.commands': 'Commands',
    'nav.privacy': 'Privacy',
    'nav.cta': 'Launch Bot',
    'sidebar.workspace': 'Workspace',
    'sidebar.language': 'Interface Language',
    'sidebar.runtime': 'Runtime',
    'runtime.storage': 'Storage',
    'runtime.locales': 'Locales',
    'runtime.image': 'Image Engine',
    'runtime.queues': 'Queues',
    'create.title': 'Launch a Telegram Sticker Bot from Your Token',
    'create.subtitle': 'Paste a BotFather HTTP API token to verify it with Telegram and immediately run a complete sticker, custom emoji, mosaic, and media editing bot.',
    'form.tokenLabel': 'Telegram Bot Token',
    'form.show': 'Show',
    'form.hide': 'Hide',
    'form.verify': 'Verify',
    'form.verifying': 'Verifying...',
    'form.verified': 'Verified',
    'form.tokenHint': 'Tokens stay on the server and are never exposed back in dashboard responses.',
    'form.localeLabel': 'Default Bot Language',
    'form.adminLabel': 'Admin Telegram ID (Optional)',
    'form.syncLabel': 'Register Telegram command menu (/start, /new, /packs, /clear) on launch',
    'form.launch': 'Create & Launch Bot',
    'form.launching': 'Launching Bot...',
    'success.open': 'Open in Telegram',
    'success.manage': 'Manage Active Bots',
    'guide.title': 'How to Get a Bot Token',
    'guide.step1Title': '01. Open @BotFather in Telegram',
    'guide.step1Desc': 'Start a chat with @BotFather and send the /newbot command.',
    'guide.step2Title': '02. Choose a Name and Username',
    'guide.step2Desc': 'Pick any display name and a username ending in "bot" (for example, my_sticker_bot).',
    'guide.step3Title': '03. Paste the Token Here',
    'guide.step3Desc': 'Copy the HTTP API token provided by BotFather, verify it, and click Create & Launch Bot.',
    'guide.includedTitle': 'Included Automatically',
    'guide.cap1': 'Create static, animated, video & custom emoji packs',
    'guide.cap2': 'Copy or restore existing Telegram sticker packs',
    'guide.cap3': 'Photo border framing, mosaic splitting & background tools',
    'guide.cap4': 'Co-editing links and 17 built-in user interface languages',
    'bots.title': 'Active Bot Instances',
    'bots.subtitle': 'Monitor live polling bots, sync their Telegram command menus, or stop and remove instances.',
    'bots.refresh': 'Refresh',
    'bots.emptyTitle': 'No Bots Launched Yet',
    'bots.emptyDesc': 'Enter a @BotFather token in the Create Bot workspace to start your first live Telegram sticker bot.',
    'bots.emptyAction': 'Create First Bot',
    'filter.all': 'All',
    'filter.running': 'Running',
    'filter.stopped': 'Stopped',
    'table.bot': 'Bot',
    'table.id': 'Bot ID',
    'table.token': 'Token',
    'table.locale': 'Locale',
    'table.updates': 'Updates',
    'table.status': 'Status',
    'table.actions': 'Actions',
    'status.running': 'Running',
    'status.stopped': 'Stopped',
    'status.error': 'Error',
    'action.open': 'Open',
    'action.sync': 'Sync',
    'action.stop': 'Stop',
    'action.start': 'Start',
    'action.log': 'Activity',
    'action.remove': 'Remove',
    'common.close': 'Close',
    'commands.title': 'Built-in Bot Commands & Studio Tools',
    'commands.subtitle': 'Every bot created here automatically runs the full Boom-Stik-Bot handler pipeline and localized menus.',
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
    'nav.create': 'বট তৈরি করুন',
    'nav.bots': 'চলমান বটসমূহ',
    'nav.commands': 'কমান্ড ও টুলস',
    'nav.privacy': 'প্রাইভেসি',
    'nav.cta': 'বট চালু করুন',
    'sidebar.workspace': 'ওয়ার্কস্পেস',
    'sidebar.language': 'ভাষা নির্বাচন',
    'sidebar.runtime': 'সার্ভার তথ্য',
    'runtime.storage': 'ডেটা স্টোরেজ',
    'runtime.locales': 'বটের ভাষা',
    'runtime.image': 'ইমেজ ইঞ্জিন',
    'runtime.queues': 'কিউ সার্ভিস',
    'create.title': 'শুধু বট টোকেন দিয়েই আপনার টেলিগ্রাম স্টিকার বট তৈরি করুন',
    'create.subtitle': '@BotFather থেকে পাওয়া HTTP API টোকেন এখানে দিন — যাচাই করেই সাথে সাথে স্টিকার, কাস্টম ইমোজি, মোজাইক ও মিডিয়া এডিটিং বট লাইভ হয়ে যাবে।',
    'form.tokenLabel': 'টেলিগ্রাম বট টোকেন (Bot Token)',
    'form.show': 'দেখুন',
    'form.hide': 'লুকান',
    'form.verify': 'যাচাই করুন',
    'form.verifying': 'যাচাই হচ্ছে...',
    'form.verified': 'যাচাই সম্পন্ন',
    'form.tokenHint': 'টোকেন শুধুমাত্র সার্ভারে নিরাপদ থাকে, কখনো ব্রাউজারে ফেরত পাঠানো হয় না।',
    'form.localeLabel': 'বটের ডিফল্ট ভাষা',
    'form.adminLabel': 'অ্যাডমিন টেলিগ্রাম আইডি (ঐচ্ছিক)',
    'form.syncLabel': 'চালু হওয়ার সাথে সাথে টেলিগ্রাম কমান্ড মেনু (/start, /new, /packs, /clear) সেট করুন',
    'form.launch': 'বট তৈরি ও চালু করুন',
    'form.launching': 'বট চালু হচ্ছে...',
    'success.open': 'টেলিগ্রামে খুলুন',
    'success.manage': 'বট তালিকা দেখুন',
    'guide.title': 'কীভাবে বট টোকেন পাবেন',
    'guide.step1Title': '০১. টেলিগ্রামে @BotFather খুলুন',
    'guide.step1Desc': '@BotFather-এ গিয়ে /newbot কমান্ড পাঠান।',
    'guide.step2Title': '০২. নাম ও ইউজারনেম দিন',
    'guide.step2Desc': 'বটের একটি নাম দিন এবং শেষে "bot" যুক্ত একটি ইউজারনেম দিন (যেমন: my_sticker_bot)।',
    'guide.step3Title': '০৩. টোকেন এখানে পেস্ট করুন',
    'guide.step3Desc': 'BotFather-এর দেওয়া HTTP API টোকেন কপি করে এখানে পেস্ট করুন এবং চালু করুন।',
    'guide.includedTitle': 'বটে যা যা থাকছে',
    'guide.cap1': 'স্ট্যাটিক, অ্যানিমেটেড, ভিডিও ও কাস্টম ইমোজি প্যাক তৈরি',
    'guide.cap2': 'অন্যের স্টিকার প্যাক কপি ও নিজের প্যাক রিস্টোর সুবিধা',
    'guide.cap3': 'ছবির ফ্রেম, মোজাইক গ্রিড ও ব্যাকগ্রাউন্ড টুলস',
    'guide.cap4': 'একসাথে এডিট (Co-edit) লিংক ও ১৭টি ভাষার সাপোর্ট',
    'bots.title': 'চালুকৃত বটসমূহ',
    'bots.subtitle': 'সব সচল বট দেখুন, কমান্ড মেনু সিঙ্ক করুন, অথবা প্রয়োজনে বট বন্ধ/রিমুভ করুন।',
    'bots.refresh': 'রিফ্রেশ',
    'bots.emptyTitle': 'এখনো কোনো বট চালু করা হয়নি',
    'bots.emptyDesc': 'প্রথম টেলিগ্রাম স্টিকার বট চালু করতে Create Bot পাতায় আপনার @BotFather টোকেন দিন।',
    'bots.emptyAction': 'প্রথম বট তৈরি করুন',
    'filter.all': 'সব',
    'filter.running': 'চালু',
    'filter.stopped': 'বন্ধ',
    'table.bot': 'বট',
    'table.id': 'বট আইডি',
    'table.token': 'টোকেন',
    'table.locale': 'ভাষা',
    'table.updates': 'আপডেট',
    'table.status': 'অবস্থা',
    'table.actions': 'অ্যাকশন',
    'status.running': 'চালু আছে',
    'status.stopped': 'বন্ধ',
    'status.error': 'ত্রুটি',
    'action.open': 'খুলুন',
    'action.sync': 'সিঙ্ক',
    'action.stop': 'বন্ধ করুন',
    'action.start': 'চালু করুন',
    'action.log': 'লগ',
    'action.remove': 'মুছুন',
    'common.close': 'বন্ধ',
    'commands.title': 'বিল্ট-ইন বট কমান্ড ও স্টুডিও টুলস',
    'commands.subtitle': 'এখান থেকে তৈরি প্রতিটি বটেই সম্পূর্ণ Boom-Stik-Bot ফিচার ও কমান্ড সিস্টেম সক্রিয় থাকে।',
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
  view: 'create',
  filter: 'all',
  search: '',
  bots: [],
  capabilities: null,
  selectedBotId: null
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
  updateBreadcrumb()
  renderBotsTable()
}

function updateBreadcrumb () {
  const map = {
    create: t('nav.create'),
    bots: t('nav.bots'),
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
  if (nextView === 'bots') loadBots()
}

function setFeedback (message, isError = false) {
  const el = qs('#formFeedback')
  if (!el) return
  if (!message) {
    el.className = 'feedback hidden'
    el.textContent = ''
    return
  }
  el.className = `feedback ${isError ? 'is-error' : 'is-ok'}`
  el.textContent = message
}

function renderCapabilities () {
  const cap = state.capabilities
  if (!cap) return
  qs('#capStorage').textContent = cap.storage === 'mongodb' ? 'MongoDB' : 'In-Memory'
  qs('#capLocales').textContent = String((cap.locales || []).length)
  qs('#capSharp').textContent = cap.sharp ? 'Sharp' : 'Unavailable'
  qs('#capQueues').textContent = cap.redisQueues ? 'Redis Bull' : 'Standby'
  qs('#runtimeSummary').textContent = `Polling · ${(cap.locales || []).length} locales · ${cap.storage === 'mongodb' ? 'MongoDB' : 'In-Memory'}`

  const select = qs('#localeSelect')
  if (select && select.options.length === 0) {
    const locales = cap.locales && cap.locales.length ? cap.locales : ['en']
    for (const code of locales) {
      const opt = document.createElement('option')
      opt.value = code
      opt.textContent = LOCALE_NAMES[code] || code
      if (code === 'en') opt.selected = true
      select.appendChild(opt)
    }
  }
}

async function loadCapabilities () {
  try {
    state.capabilities = await apiJson('/api/capabilities')
    renderCapabilities()
  } catch (err) {
    console.warn('Failed to load capabilities:', err.message)
  }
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
  setFeedback('')
  qs('#verifyPreview').classList.add('hidden')

  if (!token) {
    setFeedback(state.lang === 'bn' ? 'দয়া করে প্রথমে একটি বট টোকেন দিন।' : 'Please enter a bot token first.', true)
    return
  }

  btn.disabled = true
  btn.textContent = t('form.verifying')
  try {
    const res = await apiJson('/api/bots/verify', {
      method: 'POST',
      body: JSON.stringify({ token })
    })
    showVerifyPreview(res.bot)
  } catch (err) {
    setFeedback(err.message, true)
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
  const submitBtn = qs('#launchSubmitBtn')

  setFeedback('')
  qs('#launchSuccess').classList.add('hidden')

  if (!token) {
    setFeedback(state.lang === 'bn' ? 'বট চালু করতে একটি বৈধ টোকেন দিন।' : 'Enter a valid BotFather token to launch.', true)
    return
  }

  submitBtn.disabled = true
  submitBtn.textContent = t('form.launching')

  try {
    const res = await apiJson('/api/bots', {
      method: 'POST',
      body: JSON.stringify({ token, defaultLocale, adminId, syncCommands })
    })
    const bot = res.bot
    showVerifyPreview({
      id: bot.id,
      username: bot.username,
      first_name: bot.firstName,
      supports_inline_queries: bot.supportsInlineQueries,
      can_join_groups: bot.canJoinGroups
    })

    qs('#launchedBotTitle').textContent = `${bot.firstName} (@${bot.username})`
    qs('#launchedBotDesc').textContent = state.lang === 'bn'
      ? 'বট সফলভাবে চালু হয়েছে এবং টেলিগ্রাম আপডেট গ্রহণ করছে। এখনই টেলিগ্রামে গিয়ে /start পাঠিয়ে পরীক্ষা করুন।'
      : `Bot is live and polling Telegram updates. Open @${bot.username} in Telegram and send /start to create your first sticker pack.`
    qs('#openTelegramLink').href = bot.telegramUrl
    qs('#launchSuccess').classList.remove('hidden')
    qs('#tokenInput').value = ''

    await loadBots()
  } catch (err) {
    setFeedback(err.message, true)
  } finally {
    submitBtn.disabled = false
    submitBtn.textContent = t('form.launch')
  }
}

function statusMeta (status) {
  if (status === 'running') return { cls: 'state-running', label: t('status.running') }
  if (status === 'error') return { cls: 'state-error', label: t('status.error') }
  return { cls: 'state-stopped', label: t('status.stopped') }
}

function renderBotsTable () {
  const countEl = qs('#sideBotsCount')
  if (countEl) {
    const runningCount = state.bots.filter((b) => b.status === 'running').length
    countEl.textContent = String(runningCount)
  }

  const tbody = qs('#botsTableBody')
  const emptyEl = qs('#botsEmpty')
  const wrapEl = qs('#botsTableWrap')
  if (!tbody || !emptyEl || !wrapEl) return

  const q = state.search.trim().toLowerCase()
  const filtered = state.bots.filter((b) => {
    if (state.filter === 'running' && b.status !== 'running') return false
    if (state.filter === 'stopped' && b.status === 'running') return false
    if (q && !(`${b.username} ${b.firstName} ${b.id}`.toLowerCase().includes(q))) return false
    return true
  })

  tbody.textContent = ''

  if (state.bots.length === 0) {
    emptyEl.classList.remove('hidden')
    wrapEl.classList.add('hidden')
    return
  }

  emptyEl.classList.add('hidden')
  wrapEl.classList.remove('hidden')

  if (filtered.length === 0) {
    const tr = document.createElement('tr')
    const td = document.createElement('td')
    td.colSpan = 7
    td.textContent = state.lang === 'bn' ? 'কোনো মিল পাওয়া যায়নি।' : 'No matching bot instances found.'
    tr.appendChild(td)
    tbody.appendChild(tr)
    return
  }

  for (const bot of filtered) {
    const tr = document.createElement('tr')

    // Bot cell
    const tdBot = document.createElement('td')
    const cellBox = document.createElement('div')
    cellBox.className = 'bot-cell'
    const nameSpan = document.createElement('span')
    nameSpan.className = 'bot-cell-name'
    nameSpan.textContent = bot.firstName
    const userLink = document.createElement('a')
    userLink.className = 'bot-cell-user font-mono'
    userLink.href = bot.telegramUrl
    userLink.target = '_blank'
    userLink.rel = 'noopener noreferrer'
    userLink.textContent = `@${bot.username}`
    cellBox.append(nameSpan, userLink)
    tdBot.appendChild(cellBox)

    // ID
    const tdId = document.createElement('td')
    tdId.className = 'font-mono tabular-nums'
    tdId.textContent = bot.id

    // Masked Token
    const tdTok = document.createElement('td')
    tdTok.className = 'font-mono'
    tdTok.textContent = bot.maskedToken

    // Locale
    const tdLocale = document.createElement('td')
    tdLocale.className = 'font-mono'
    tdLocale.textContent = bot.defaultLocale

    // Updates
    const tdUpdates = document.createElement('td')
    tdUpdates.className = 'num font-mono tabular-nums'
    tdUpdates.textContent = String(bot.updatesCount || 0)

    // Status
    const tdStatus = document.createElement('td')
    const st = statusMeta(bot.status)
    const stSpan = document.createElement('span')
    stSpan.className = `state-tag ${st.cls}`
    stSpan.textContent = st.label
    if (bot.lastError) stSpan.title = bot.lastError
    tdStatus.appendChild(stSpan)

    // Actions
    const tdActions = document.createElement('td')
    tdActions.className = 'actions-col'
    const actionsBox = document.createElement('div')
    actionsBox.className = 'row-actions'

    const openLink = document.createElement('a')
    openLink.className = 'btn btn-secondary btn-sm'
    openLink.href = bot.telegramUrl
    openLink.target = '_blank'
    openLink.rel = 'noopener noreferrer'
    openLink.textContent = t('action.open')

    const syncBtn = document.createElement('button')
    syncBtn.type = 'button'
    syncBtn.className = 'btn btn-secondary btn-sm'
    syncBtn.textContent = t('action.sync')
    syncBtn.addEventListener('click', () => handleBotAction(bot.id, 'sync-commands', syncBtn))

    const toggleBtn = document.createElement('button')
    toggleBtn.type = 'button'
    toggleBtn.className = 'btn btn-secondary btn-sm'
    toggleBtn.textContent = bot.status === 'running' ? t('action.stop') : t('action.start')
    toggleBtn.addEventListener('click', () => handleBotAction(bot.id, bot.status === 'running' ? 'stop' : 'start', toggleBtn))

    const logBtn = document.createElement('button')
    logBtn.type = 'button'
    logBtn.className = 'btn btn-secondary btn-sm'
    logBtn.textContent = t('action.log')
    logBtn.addEventListener('click', () => showBotActivity(bot.id))

    const removeBtn = document.createElement('button')
    removeBtn.type = 'button'
    removeBtn.className = 'btn btn-danger-ghost btn-sm'
    removeBtn.textContent = t('action.remove')
    removeBtn.addEventListener('click', () => handleDeleteBot(bot.id, removeBtn))

    actionsBox.append(openLink, syncBtn, toggleBtn, logBtn, removeBtn)
    tdActions.appendChild(actionsBox)

    tr.append(tdBot, tdId, tdTok, tdLocale, tdUpdates, tdStatus, tdActions)
    tbody.appendChild(tr)
  }

  if (state.selectedBotId) {
    showBotActivity(state.selectedBotId)
  }
}

function showBotActivity (botId) {
  const bot = state.bots.find((b) => b.id === botId)
  const panel = qs('#activityPanel')
  const list = qs('#activityList')
  const title = qs('#activityTitle')
  if (!bot || !panel || !list || !title) return

  state.selectedBotId = botId
  title.textContent = `@${bot.username} — ${t('action.log')}`
  list.textContent = ''

  const entries = bot.activity && bot.activity.length ? bot.activity : [{ at: bot.createdAt, text: 'No updates processed yet.' }]
  for (const item of entries) {
    const li = document.createElement('li')
    const ts = document.createElement('span')
    ts.className = 'tabular-nums'
    ts.textContent = item.at ? new Date(item.at).toLocaleTimeString() : ''
    const msg = document.createElement('span')
    msg.textContent = item.text
    li.append(ts, msg)
    list.appendChild(li)
  }
  panel.classList.remove('hidden')
}

async function handleBotAction (id, action, btn) {
  btn.disabled = true
  try {
    await apiJson(`/api/bots/${id}/${action}`, { method: 'POST' })
    await loadBots()
  } catch (err) {
    console.error(err)
  } finally {
    btn.disabled = false
  }
}

async function handleDeleteBot (id, btn) {
  btn.disabled = true
  try {
    await apiJson(`/api/bots/${id}`, { method: 'DELETE' })
    if (state.selectedBotId === id) {
      state.selectedBotId = null
      qs('#activityPanel').classList.add('hidden')
    }
    await loadBots()
  } catch (err) {
    console.error(err)
  } finally {
    btn.disabled = false
  }
}

async function loadBots () {
  try {
    const res = await apiJson('/api/bots')
    state.bots = res.bots || []
    renderBotsTable()
  } catch (err) {
    console.warn('Failed to fetch bots:', err.message)
  }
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

  qs('#topLaunchBtn').addEventListener('click', () => {
    switchView('create')
    qs('#tokenInput').focus()
  })

  qs('#emptyCreateBtn').addEventListener('click', () => {
    switchView('create')
    qs('#tokenInput').focus()
  })

  qs('#goToFleetBtn').addEventListener('click', () => switchView('bots'))
  qs('#refreshBotsBtn').addEventListener('click', loadBots)
  qs('#closeActivityBtn').addEventListener('click', () => {
    state.selectedBotId = null
    qs('#activityPanel').classList.add('hidden')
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

  qsa('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.getAttribute('data-filter') || 'all'
      qsa('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn))
      renderBotsTable()
    })
  })

  qs('#botSearchInput').addEventListener('input', (e) => {
    state.search = e.target.value || ''
    renderBotsTable()
  })
}

async function init () {
  bindEvents()
  applyTranslations()
  await Promise.all([loadCapabilities(), loadBots()])
}

init()
