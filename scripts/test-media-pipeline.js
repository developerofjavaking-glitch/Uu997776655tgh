const assert = require('assert')
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const sharp = require('sharp')

const { sniffMedia, isVideoContainer } = require('../utils/sniff-media')
const { convertVideoToSticker, convertVideoToNote } = require('../utils/video-converter')
const { splitImage } = require('../utils/mosaic-split')
const { generatePreview } = require('../utils/mosaic-preview')

let passed = 0
let failed = 0

async function test (name, fn) {
  try {
    await fn()
    passed++
    console.log(`  PASS  ${name}`)
  } catch (err) {
    failed++
    console.log(`  FAIL  ${name}\n        ${err.stack || err.message}`)
  }
}

async function main () {
  await test('all 14 banner PNGs exist and decode cleanly', async () => {
    const expected = [
      'boost', 'catalog', 'description', 'donate', 'emoji', 'group', 'help',
      'language', 'mosaic', 'new-pack', 'origin', 'packs', 'publish', 'welcome'
    ]
    const distDir = path.resolve(__dirname, '../banners/dist')
    for (const name of expected) {
      const file = path.join(distDir, `${name}.png`)
      assert.ok(fs.existsSync(file), `missing banner ${name}.png`)
      const meta = await sharp(file).metadata()
      assert.ok(meta.width > 100 && meta.height > 50, `invalid dimensions for ${name}.png`)
    }
  })

  await test('sniffMedia distinguishes static PNG vs animated APNG', async () => {
    const staticPng = await sharp({
      create: { width: 32, height: 32, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 1 } }
    }).png().toBuffer()
    assert.strictEqual(sniffMedia(staticPng), 'png')
    assert.strictEqual(isVideoContainer(staticPng), false)

    const f1 = await sharp({ create: { width: 32, height: 32, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 1 } } }).png().toBuffer()
    const f2 = await sharp({ create: { width: 32, height: 32, channels: 4, background: { r: 0, g: 0, b: 255, alpha: 1 } } }).png().toBuffer()
    const gifBuf = await sharp([f1, f2], { join: { animated: true } }).gif({ loop: 0 }).toBuffer()
    const apngBuf = execFileSync('ffmpeg', ['-y', '-i', 'pipe:0', '-f', 'apng', 'pipe:1'], {
      input: gifBuf,
      stdio: ['pipe', 'pipe', 'pipe']
    })
    assert.strictEqual(sniffMedia(apngBuf), 'apng')
    assert.strictEqual(isVideoContainer(apngBuf), true)
  })

  await test('animated GIF converts to VP9 WebM sticker within Telegram limits', async () => {
    const f1 = await sharp({ create: { width: 320, height: 240, channels: 4, background: { r: 240, g: 80, b: 40, alpha: 1 } } }).png().toBuffer()
    const f2 = await sharp({ create: { width: 320, height: 240, channels: 4, background: { r: 40, g: 140, b: 240, alpha: 1 } } }).png().toBuffer()
    const gifBuf = await sharp([f1, f2], { join: { animated: true } }).gif({ loop: 0, delay: [120, 120] }).toBuffer()

    const res = await convertVideoToSticker({ fileData: gifBuf, isEmoji: false, frameType: 'square', maxDuration: 4 })
    const out = Buffer.from(res.content, 'base64')
    assert.strictEqual(sniffMedia(out), 'webm')
    assert.ok(out.length > 100 && out.length <= 256 * 1024, `unexpected WebM size: ${out.length}`)
    assert.strictEqual(res.metadata.width, 512)
  })

  await test('animated WebP converts to VP9 WebM custom emoji cleanly', async () => {
    const f1 = await sharp({ create: { width: 120, height: 120, channels: 4, background: { r: 16, g: 185, b: 129, alpha: 1 } } }).png().toBuffer()
    const f2 = await sharp({ create: { width: 120, height: 120, channels: 4, background: { r: 99, g: 102, b: 241, alpha: 1 } } }).png().toBuffer()
    const animWebp = await sharp([f1, f2], { join: { animated: true } }).webp({ loop: 0, delay: [120, 120] }).toBuffer()

    const res = await convertVideoToSticker({ fileData: animWebp, isEmoji: true, frameType: 'square', maxDuration: 4 })
    const out = Buffer.from(res.content, 'base64')
    assert.strictEqual(sniffMedia(out), 'webm')
    assert.strictEqual(res.metadata.width, 100)
    assert.strictEqual(res.metadata.height, 100)
    assert.ok(out.length <= 64 * 1024)
  })

  await test('EXIF orientation 6 portrait JPEG is upright in mosaic preview & split and framed sticker', async () => {
    const rawPortrait = await sharp({
      create: { width: 400, height: 200, channels: 3, background: { r: 22, g: 119, b: 255 } }
    }).jpeg().withMetadata({ orientation: 6 }).toBuffer()

    const preview = await generatePreview(rawPortrait, 3, 2)
    const pMeta = await sharp(preview).metadata()
    assert.ok(pMeta.height > pMeta.width, `expected portrait preview, got ${pMeta.width}x${pMeta.height}`)

    const cells = await splitImage(rawPortrait, 2, 2)
    assert.strictEqual(cells.length, 4)
    const cMeta = await sharp(cells[0]).metadata()
    assert.strictEqual(cMeta.width, 100)
    assert.strictEqual(cMeta.height, 100)

    const framed = await convertVideoToSticker({ fileData: rawPortrait, isEmoji: false, frameType: 'rounded', maxDuration: 4 })
    assert.strictEqual(framed.metadata.width, 512)
    assert.strictEqual(framed.metadata.height, 512)
  })

  await test('animated WebP converts cleanly in /round video note converter', async () => {
    const f1 = await sharp({ create: { width: 128, height: 128, channels: 4, background: { r: 255, g: 120, b: 0, alpha: 1 } } }).png().toBuffer()
    const f2 = await sharp({ create: { width: 128, height: 128, channels: 4, background: { r: 0, g: 120, b: 255, alpha: 1 } } }).png().toBuffer()
    const animWebp = await sharp([f1, f2], { join: { animated: true } }).webp({ loop: 0 }).toBuffer()

    const note = await convertVideoToNote({ fileData: animWebp, maxDuration: 4 })
    const out = Buffer.from(note.content, 'base64')
    assert.strictEqual(sniffMedia(out), 'mp4')
  })

  console.log(`\n${passed} passed, ${failed} failed`)
  if (failed > 0) process.exit(1)
  console.log('media-pipeline test OK')
}

main()
