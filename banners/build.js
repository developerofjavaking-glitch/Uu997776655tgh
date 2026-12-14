#!/usr/bin/env node
/**
 * Banner build script.
 * Reads HTML templates from banners/src/ and exports high-DPI PNG renders
 * into banners/dist/ using Sharp + SVG (no headless browser required).
 * Run: `npm run banners:build` (or `node banners/build.js`).
 */

const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const WIDTH = 960
const HEIGHT = 360
const SCALE = 2 // retina output → 1920×720 (or 1280×720 for description)

const SRC = path.join(__dirname, 'src')
const DIST = path.join(__dirname, 'dist')

const BANNERS = [
  { name: 'welcome', file: 'welcome.html' },
  { name: 'packs', file: 'packs.html' },
  { name: 'catalog', file: 'catalog.html' },
  { name: 'new-pack', file: 'new-pack.html' },
  { name: 'boost', file: 'boost.html' },
  { name: 'help', file: 'help.html' },
  { name: 'donate', file: 'donate.html' },
  { name: 'origin', file: 'origin.html' },
  { name: 'publish', file: 'publish.html' },
  { name: 'language', file: 'language.html' },
  { name: 'emoji', file: 'emoji.html' },
  { name: 'group', file: 'group.html' },
  { name: 'mosaic', file: 'mosaic.html' },
  { name: 'description', file: 'description.html', width: 640, height: 360 }
]

const decodeHtml = (s) => String(s || '')
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")

const escapeXml = (s) => String(s || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')

function parseTemplate (html, defaults) {
  const pick = (re, fallback) => {
    const m = html.match(re)
    return m ? m[1].trim() : fallback
  }

  const sky0 = pick(/--sky-0:\s*([^;}\s]+)/, '#5BAEEF')
  const sky1 = pick(/--sky-1:\s*([^;}\s]+)/, '#4693DA')
  const sky2 = pick(/--sky-2:\s*([^;}\s]+)/, '#2E7BC8')
  const inkShadow = pick(/--ink-shadow:\s*([^;}\n]+)/, 'rgba(10, 45, 95, 0.24)')
  const patternSize = parseFloat(pick(/--pattern-size:\s*([0-9.]+)px/, '380')) || 380
  const patternOpacity = parseFloat(pick(/--pattern-opacity:\s*([0-9.]+)/, '0.42')) || 0.42

  const brandName = decodeHtml(pick(/<h1[^>]*class="brand__name"[^>]*>([\s\S]*?)<\/h1>/, 'Boom-Stik-Bot'))
  const brandTag = decodeHtml(pick(/<p[^>]*class="brand__tag"[^>]*>([\s\S]*?)<\/p>/, ''))
  const isMascot = html.includes('tile--mascot')

  const svgMatch = html.match(/<div class="tile tile--icon">[\s\S]*?<svg[^>]*>([\s\S]*?)<\/svg>/)
  const iconPaths = svgMatch ? svgMatch[1].trim() : ''

  const statsBlockMatch = html.match(/<div class="stats">([\s\S]*?)<\/div>/)
  const statsItems = []
  if (statsBlockMatch) {
    const spanRe = /<span>([\s\S]*?)<\/span>/g
    let sm
    while ((sm = spanRe.exec(statsBlockMatch[1])) !== null) {
      const text = decodeHtml(sm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
      if (text) statsItems.push(text)
    }
  }

  const customNameSize = pick(/\.brand__name\s*\{[^}]*font-size:\s*([0-9.]+)px/, '')
  return {
    w: defaults.width || WIDTH,
    h: defaults.height || HEIGHT,
    sky0,
    sky1,
    sky2,
    inkShadow,
    patternSize,
    patternOpacity,
    brandName,
    brandTag,
    isMascot,
    iconPaths,
    statsItems,
    customNameSize: customNameSize ? parseFloat(customNameSize) : null
  }
}

async function buildBannerSvg (spec, mascotDataUri, patternInner) {
  const {
    w,
    h,
    sky0,
    sky1,
    sky2,
    inkShadow,
    patternSize,
    patternOpacity,
    brandName,
    brandTag,
    isMascot,
    iconPaths,
    statsItems,
    customNameSize
  } = spec

  const scale = SCALE
  const W = w * scale
  const H = h * scale

  const isCompact = w <= 640
  const leftPad = (isCompact ? 44 : 56) * scale
  const rightPad = (isCompact ? 40 : 48) * scale
  const tileSize = (isCompact ? 200 : 230) * scale
  const tileRadius = (isCompact ? 44 : 50) * scale
  const tileX = W - rightPad - tileSize
  const tileY = (H - tileSize) / 2
  const tileCx = tileX + tileSize / 2
  const tileCy = tileY + tileSize / 2

  const maxTitleWidth = tileX - leftPad - 24 * scale
  let nameFontSize = (customNameSize || 128) * scale
  const approxWidth = brandName.length * nameFontSize * 0.50
  if (approxWidth > maxTitleWidth) {
    nameFontSize = Math.floor(nameFontSize * (maxTitleWidth / approxWidth))
  }
  const tagFontSize = (isCompact ? 22 : 26) * scale

  const centerY = H / 2
  const nameY = centerY - 6 * scale
  const tagY = nameY + tagFontSize + 18 * scale

  const patternTileW = patternSize * scale
  const patternRatio = patternTileW / 480
  const patternOpacityScaled = (patternOpacity * 0.34).toFixed(3)

  const statsText = statsItems.length > 0
    ? statsItems.join('   •   ')
    : 'BOOM-STIK-BOT   •   STICKER STUDIO'
  const statsY = H - (isCompact ? 20 : 22) * scale
  const statsFontSize = (isCompact ? 16 : 19) * scale

  const tileContent = isMascot
    ? `
      <g transform="rotate(8 ${tileCx} ${tileCy})">
        <rect x="${tileX}" y="${tileY + 18}" width="${tileSize}" height="${tileSize}" rx="${tileRadius}" fill="${inkShadow}" opacity="0.9"/>
        <clipPath id="tileClip">
          <rect x="${tileX}" y="${tileY}" width="${tileSize}" height="${tileSize}" rx="${tileRadius}"/>
        </clipPath>
        <image href="${mascotDataUri}" x="${tileX}" y="${tileY}" width="${tileSize}" height="${tileSize}" preserveAspectRatio="xMidYMid slice" clip-path="url(#tileClip)"/>
        <rect x="${tileX}" y="${tileY}" width="${tileSize}" height="${tileSize}" rx="${tileRadius}" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="2"/>
      </g>`
    : `
      <g transform="rotate(8 ${tileCx} ${tileCy})">
        <rect x="${tileX}" y="${tileY + 18}" width="${tileSize}" height="${tileSize}" rx="${tileRadius}" fill="${inkShadow}" opacity="0.9"/>
        <rect x="${tileX}" y="${tileY}" width="${tileSize}" height="${tileSize}" rx="${tileRadius}" fill="url(#tileGrad)" stroke="rgba(255,255,255,0.42)" stroke-width="2"/>
        <rect x="${tileX + 8}" y="${tileY + 8}" width="${tileSize - 16}" height="${tileSize * 0.45}" rx="${tileRadius - 6}" fill="url(#glossGrad)"/>
        <g transform="translate(${tileCx - 134}, ${tileCy - 134}) scale(11.1667)" fill="none" stroke="${sky2}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          ${iconPaths}
        </g>
      </g>`

  const brandTagSvg = brandTag
    ? `
  <text
    x="${leftPad}"
    y="${tagY + 4}"
    font-family="Liberation Sans Narrow, Liberation Sans, DejaVu Sans, sans-serif"
    font-size="${tagFontSize}"
    font-weight="700"
    font-style="italic"
    letter-spacing="2"
    fill="${inkShadow}"
  >${escapeXml(brandTag.toUpperCase())}</text>
  <text
    x="${leftPad}"
    y="${tagY}"
    font-family="Liberation Sans Narrow, Liberation Sans, DejaVu Sans, sans-serif"
    font-size="${tagFontSize}"
    font-weight="700"
    font-style="italic"
    letter-spacing="2"
    fill="rgba(255,255,255,0.9)"
  >${escapeXml(brandTag.toUpperCase())}</text>`
    : ''

  const statsSvg = statsText
    ? `
  <text
    x="${leftPad}"
    y="${statsY}"
    font-family="Liberation Sans Narrow, Liberation Sans, DejaVu Sans, sans-serif"
    font-size="${statsFontSize}"
    font-weight="700"
    font-style="italic"
    letter-spacing="3"
    fill="rgba(255,255,255,0.88)"
  >${escapeXml(statsText.toUpperCase())}</text>`
    : ''

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bgGrad" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stop-color="${sky0}"/>
      <stop offset="50%" stop-color="${sky1}"/>
      <stop offset="100%" stop-color="${sky2}"/>
    </linearGradient>
    <radialGradient id="glowTL" cx="20%" cy="100%" r="60%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowTR" cx="90%" cy="0%" r="55%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="tileGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="60%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#EFF3F9"/>
    </linearGradient>
    <linearGradient id="glossGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.82"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <pattern id="doodlePattern" width="${patternTileW}" height="${patternTileW}" patternUnits="userSpaceOnUse">
      <g transform="scale(${patternRatio})" opacity="${patternOpacityScaled}">
        ${patternInner}
      </g>
    </pattern>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bgGrad)"/>
  <rect width="${W}" height="${H}" fill="url(#glowTL)"/>
  <rect width="${W}" height="${H}" fill="url(#glowTR)"/>
  <rect width="${W}" height="${H}" fill="url(#doodlePattern)"/>

  <text
    x="${leftPad}"
    y="${nameY + 8}"
    font-family="Liberation Sans Narrow, Liberation Sans, DejaVu Sans, sans-serif"
    font-size="${nameFontSize}"
    font-weight="700"
    font-style="italic"
    fill="${inkShadow}"
  >${escapeXml(brandName)}</text>
  <text
    x="${leftPad}"
    y="${nameY}"
    font-family="Liberation Sans Narrow, Liberation Sans, DejaVu Sans, sans-serif"
    font-size="${nameFontSize}"
    font-weight="700"
    font-style="italic"
    fill="#FFFFFF"
  >${escapeXml(brandName)}</text>

  ${brandTagSvg}

  ${statsSvg}

  ${tileContent}
</svg>`
}

async function main () {
  fs.mkdirSync(DIST, { recursive: true })

  const mascotPath = path.join(SRC, 'assets', 'mascot.jpg')
  const mascotBuf = fs.readFileSync(mascotPath)
  const mascotDataUri = `data:image/jpeg;base64,${mascotBuf.toString('base64')}`

  const patternRaw = fs.readFileSync(path.join(SRC, 'assets', 'pattern.svg'), 'utf8')
  const patternInnerMatch = patternRaw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/)
  const patternInner = patternInnerMatch ? patternInnerMatch[1] : ''

  for (const entry of BANNERS) {
    const src = path.join(SRC, entry.file)
    if (!fs.existsSync(src)) {
      console.warn(`[banners] skip ${entry.name}: ${entry.file} not found`)
      continue
    }
    const html = fs.readFileSync(src, 'utf8')
    const spec = parseTemplate(html, entry)
    const svg = await buildBannerSvg(spec, mascotDataUri, patternInner)
    const out = path.join(DIST, `${entry.name}.png`)
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out)
    const bytes = fs.statSync(out).size
    console.log(`[banners] ✓ ${entry.name.padEnd(11)} → ${path.relative(process.cwd(), out)}  (${(bytes / 1024).toFixed(1)} KB)`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
