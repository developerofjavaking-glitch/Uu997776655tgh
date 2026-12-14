const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFile } = require('child_process')
const { promisify } = require('util')
const sharp = require('sharp')
const downloadFileByUrl = require('./download-file-by-url')
const { sniffMedia } = require('./sniff-media')
const { MAX_INPUT_PIXELS } = require('./image-limits')
const log = require('./logger').scope('video-converter')

const execFileAsync = promisify(execFile)

const FFMPEG_BIN = process.env.FFMPEG_PATH || 'ffmpeg'
const FFPROBE_BIN = process.env.FFPROBE_PATH || 'ffprobe'

const STICKER_MAX_BYTES = 248 * 1024
const EMOJI_MAX_BYTES = 62 * 1024
const TARGET_DURATION_S = 2.80
const MAX_STICKER_DURATION_S = 2.88
const STILL_CODECS = new Set(['png', 'mjpeg', 'jpeg', 'webp', 'bmp', 'tiff'])

const FRAME_RADII = {
  circle: 0.5,
  rounded: 0.22,
  medium: 0.14,
  lite: 0.08
}

function parseFrameRate (rateStr) {
  if (!rateStr || typeof rateStr !== 'string') return 30
  const [numStr, denStr = '1'] = rateStr.split('/')
  const num = Number(numStr)
  const den = Number(denStr)
  if (!Number.isFinite(num) || !Number.isFinite(den) || den <= 0 || num <= 0) return 30
  const fps = num / den
  if (fps > 120) return 30
  return fps
}

function getStreamRotation (stream) {
  const tagRot = Number(stream?.tags?.rotate)
  if (Number.isFinite(tagRot) && tagRot !== 0) return tagRot
  if (Array.isArray(stream?.side_data_list)) {
    for (const sd of stream.side_data_list) {
      if (Number.isFinite(Number(sd?.rotation)) && Number(sd.rotation) !== 0) {
        return Number(sd.rotation)
      }
    }
  }
  return 0
}

function parseSar (sarStr) {
  if (!sarStr || typeof sarStr !== 'string') return 1
  const [a, b] = sarStr.split(':').map(Number)
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) return 1
  return a / b
}

function computeStickerDimensions (width, height, { isEmoji, cropSquare }) {
  if (isEmoji) return { width: 100, height: 100, crop: true }
  if (cropSquare) return { width: 512, height: 512, crop: true }

  const w = Math.max(1, width)
  const h = Math.max(1, height)
  if (w >= h) {
    const outH = Math.min(512, Math.max(2, Math.round((h * 512 / w) / 2) * 2))
    return { width: 512, height: outH, crop: false }
  }
  const outW = Math.min(512, Math.max(2, Math.round((w * 512 / h) / 2) * 2))
  return { width: outW, height: 512, crop: false }
}

async function createMaskPng (width, height, frameType, outPath) {
  const ratio = FRAME_RADII[frameType]
  if (!ratio) return false
  const rx = Math.round(Math.min(width, height) * ratio)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect x="0" y="0" width="${width}" height="${height}" rx="${rx}" ry="${rx}" fill="#ffffff"/></svg>`
  await sharp(Buffer.from(svg))
    .ensureAlpha()
    .extractChannel('alpha')
    .toColourspace('b-w')
    .png()
    .toFile(outPath)
  return true
}

async function probeMedia (filePath) {
  const { stdout } = await execFileAsync(FFPROBE_BIN, [
    '-v', 'quiet',
    '-print_format', 'json',
    '-show_format',
    '-show_streams',
    filePath
  ], { timeout: 30000, maxBuffer: 4 * 1024 * 1024 })
  return JSON.parse(stdout || '{}')
}

async function readInputBuffer ({ fileData, fileUrl }) {
  if (fileData) {
    return Buffer.isBuffer(fileData) ? fileData : Buffer.from(fileData, 'base64')
  }
  if (!fileUrl) {
    throw new Error('Missing input media URL or buffer')
  }
  return downloadFileByUrl(String(fileUrl), 60000)
}

async function normalizeInputForFfmpeg (inputBuf) {
  const kind = sniffMedia(inputBuf)
  if (kind === 'webp') {
    const img = sharp(inputBuf, { animated: true, failOn: 'none', limitInputPixels: MAX_INPUT_PIXELS })
    const meta = await img.metadata().catch(() => null)
    if (meta?.pages && meta.pages > 1) {
      return img.gif().toBuffer()
    }
    return sharp(inputBuf, { failOn: 'none', limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .png({ compressionLevel: 2 })
      .toBuffer()
  }

  if (kind === 'jpeg' || kind === 'png') {
    const img = sharp(inputBuf, { failOn: 'none', limitInputPixels: MAX_INPUT_PIXELS })
    const meta = await img.metadata().catch(() => null)
    if (meta && (!meta.pages || meta.pages <= 1) && meta.orientation && meta.orientation > 1) {
      return img.rotate().png({ compressionLevel: 2 }).toBuffer()
    }
  }

  return inputBuf
}

async function runFfmpeg (args, timeoutMs = 120000) {
  try {
    await execFileAsync(FFMPEG_BIN, args, {
      timeout: timeoutMs,
      maxBuffer: 8 * 1024 * 1024
    })
  } catch (err) {
    const stderr = String(err?.stderr || err?.message || '').trim()
    const tail = stderr.split('\n').slice(-5).join(' | ')
    throw new Error(`ffmpeg failed: ${tail || 'unknown error'}`)
  }
}

async function convertVideoToSticker (jobData) {
  const {
    fileUrl,
    fileData,
    isEmoji = false,
    frameType = 'square',
    forceCrop = false,
    maxDuration = 4
  } = jobData || {}

  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'bstik-vid-'))
  try {
    const rawBuf = await readInputBuffer({ fileData, fileUrl })
    if (!rawBuf || rawBuf.length === 0) {
      throw new Error('Empty input video buffer')
    }
    const inputBuf = await normalizeInputForFfmpeg(rawBuf)

    const inPath = path.join(tmpDir, 'input')
    const outPath = path.join(tmpDir, 'output.webm')
    const maskPath = path.join(tmpDir, 'mask.png')
    await fs.promises.writeFile(inPath, inputBuf)

    const probe = await probeMedia(inPath)
    const vStream = (probe.streams || []).find((s) => s.codec_type === 'video')
    if (!vStream) {
      throw new Error('Input file has no video stream')
    }

    let rawWidth = Number(vStream.width) || 512
    let rawHeight = Number(vStream.height) || 512
    const sar = parseSar(vStream.sample_aspect_ratio)
    if (sar !== 1) rawWidth = Math.max(1, Math.round(rawWidth * sar))

    const rotation = getStreamRotation(vStream)
    if (Math.abs(rotation) % 180 === 90) {
      ;[rawWidth, rawHeight] = [rawHeight, rawWidth]
    }

    const codecName = String(vStream.codec_name || '').toLowerCase()
    const parsedStreamDur = parseFloat(vStream.duration)
    const parsedFormatDur = parseFloat(probe.format?.duration)
    const srcDuration = Number.isFinite(parsedStreamDur) && parsedStreamDur > 0
      ? parsedStreamDur
      : (Number.isFinite(parsedFormatDur) && parsedFormatDur > 0 ? parsedFormatDur : 0)

    const isStill = STILL_CODECS.has(codecName) && (Number(vStream.nb_frames) === 1 || srcDuration === 0)
    const effectiveMax = Math.max(0.5, Number(maxDuration) || 4)

    let clipDuration = srcDuration > 0 ? Math.min(srcDuration, effectiveMax) : effectiveMax
    let speed = 1
    let outDuration = clipDuration
    if (isStill) {
      clipDuration = 0.5
      outDuration = 0.5
    } else if (clipDuration > MAX_STICKER_DURATION_S) {
      speed = clipDuration / TARGET_DURATION_S
      outDuration = TARGET_DURATION_S
    }

    const hasFrameMask = Boolean(FRAME_RADII[frameType])
    const dims = computeStickerDimensions(rawWidth, rawHeight, {
      isEmoji,
      cropSquare: Boolean(forceCrop || hasFrameMask)
    })

    const hasMask = hasFrameMask ? await createMaskPng(dims.width, dims.height, frameType, maskPath) : false
    const pixFmt = String(vStream.pix_fmt || '')
    const hasAlpha = hasMask || pixFmt.includes('a') || pixFmt === 'pal8' || codecName === 'gif'

    const inFps = parseFrameRate(vStream.avg_frame_rate) || parseFrameRate(vStream.r_frame_rate) || 30
    let targetFps = isStill ? 10 : Math.min(30, Math.max(10, Math.round(inFps * speed)))

    const maxBytes = isEmoji ? EMOJI_MAX_BYTES : STICKER_MAX_BYTES
    const minBitrateK = isEmoji ? 32 : 60
    const maxBitrateK = isEmoji ? 180 : 600
    let bitrateK = Math.max(
      minBitrateK,
      Math.min(maxBitrateK, Math.floor((maxBytes * 8 * 0.8) / Math.max(0.5, outDuration) / 1000))
    )

    const crfSteps = ['32', '38', '44', '50', '56']
    let outBuf = null
    for (let attempt = 0; attempt < 5; attempt++) {
      const filters = []
      if (dims.crop) {
        filters.push("crop='min(iw,ih)':'min(iw,ih)'")
      }
      filters.push(`scale=${dims.width}:${dims.height}:flags=lanczos`)
      filters.push('setsar=1')
      if (!isStill) {
        if (speed > 1.01) {
          filters.push(`setpts=(PTS-STARTPTS)/${speed.toFixed(6)}`)
        } else {
          filters.push('setpts=PTS-STARTPTS')
        }
      }
      filters.push(`fps=${targetFps}`)

      const args = ['-y']
      if (isStill) {
        args.push('-loop', '1', '-t', '0.5', '-i', inPath)
      } else {
        args.push('-t', clipDuration.toFixed(3), '-i', inPath)
      }

      if (hasMask) {
        args.push('-loop', '1', '-i', maskPath)
        const baseChain = filters.join(',')
        args.push(
          '-filter_complex',
          `[0:v]${baseChain},format=yuva420p[base];[1:v]format=gray[m];[base][m]alphamerge=shortest=1[out]`,
          '-map', '[out]'
        )
      } else {
        filters.push(`format=${hasAlpha ? 'yuva420p' : 'yuv420p'}`)
        args.push('-vf', filters.join(','))
      }

      const cpuUsed = attempt === 0 ? '6' : attempt === 1 ? '7' : '8'
      const crf = crfSteps[Math.min(attempt, crfSteps.length - 1)]
      args.push(
        '-c:v', 'libvpx-vp9',
        '-an', '-sn', '-dn',
        '-threads', '4',
        '-deadline', 'realtime',
        '-cpu-used', cpuUsed,
        '-row-mt', '1',
        '-b:v', `${bitrateK}k`,
        '-maxrate', `${Math.round(bitrateK * 1.25)}k`,
        '-bufsize', `${bitrateK * 2}k`,
        '-crf', crf
      )

      if (hasAlpha) {
        args.push('-auto-alt-ref', '0')
      }
      args.push('-t', isStill ? '0.50' : MAX_STICKER_DURATION_S.toFixed(2))

      args.push('-f', 'webm', outPath)

      await runFfmpeg(args)
      outBuf = await fs.promises.readFile(outPath)

      if (outBuf.length <= maxBytes) break

      const ratio = (maxBytes / outBuf.length) * 0.78
      bitrateK = Math.max(16, Math.floor(bitrateK * ratio))
      targetFps = Math.max(8, Math.floor(targetFps * 0.78))
    }

    if (!outBuf || outBuf.length === 0) {
      throw new Error('Converted WebM output is empty')
    }
    if (outBuf.length > (isEmoji ? 64 * 1024 : 256 * 1024)) {
      throw new Error(`Converted WebM exceeds Telegram size limit (${outBuf.length} bytes)`)
    }

    return {
      metadata: {
        width: dims.width,
        height: dims.height,
        duration: outDuration,
        size: outBuf.length
      },
      content: outBuf.toString('base64')
    }
  } catch (err) {
    log.warn('convertVideoToSticker failed:', err.message)
    throw err
  } finally {
    await fs.promises.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
  }
}

async function convertVideoToNote (jobData) {
  const { fileUrl, fileData, maxDuration = 60 } = jobData || {}
  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'bstik-note-'))
  try {
    const rawBuf = await readInputBuffer({ fileData, fileUrl })
    if (!rawBuf || rawBuf.length === 0) {
      throw new Error('Empty input video buffer')
    }
    const inputBuf = await normalizeInputForFfmpeg(rawBuf)

    const inPath = path.join(tmpDir, 'input')
    const outPath = path.join(tmpDir, 'note.mp4')
    await fs.promises.writeFile(inPath, inputBuf)

    const probe = await probeMedia(inPath)
    const vStream = (probe.streams || []).find((s) => s.codec_type === 'video')
    if (!vStream) {
      throw new Error('Input file has no video stream')
    }
    const hasAudio = (probe.streams || []).some((s) => s.codec_type === 'audio')
    const dur = Math.max(1, Math.min(60, Number(maxDuration) || 60))

    const args = [
      '-y',
      '-t', String(dur),
      '-i', inPath,
      '-vf', "crop='min(iw,ih)':'min(iw,ih)',scale=384:384:flags=lanczos,setsar=1,setpts=PTS-STARTPTS,format=yuv420p",
      '-c:v', 'libx264',
      '-profile:v', 'main',
      '-preset', 'veryfast',
      '-crf', '26',
      '-maxrate', '900k',
      '-bufsize', '1800k',
      '-r', '30'
    ]

    if (hasAudio) {
      args.push('-c:a', 'aac', '-b:a', '64k', '-ac', '1')
    } else {
      args.push('-an')
    }

    args.push('-movflags', '+faststart', outPath)

    await runFfmpeg(args)
    const outBuf = await fs.promises.readFile(outPath)
    if (!outBuf || outBuf.length === 0) {
      throw new Error('Converted video note output is empty')
    }

    return {
      content: outBuf.toString('base64')
    }
  } catch (err) {
    log.warn('convertVideoToNote failed:', err.message)
    throw err
  } finally {
    await fs.promises.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
  }
}

module.exports = {
  convertVideoToSticker,
  convertVideoToNote,
  computeStickerDimensions,
  parseFrameRate
}
