// Componentry registry component, adapted to accept a live WebGL canvas.
import { useEffect, useLayoutEffect, useRef, type RefObject, type HTMLAttributes } from "react"

export interface AsciiEffectProps extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  pointerTarget?: RefObject<HTMLElement | null>
  imageSrc?: string
  liveFrame?: RefObject<((canvas: HTMLCanvasElement, now: number) => void) | null>
  alt?: string
  variant?: "image" | "flow" | "glitch"
  chars?: string
  edgeFade?: number
  fontSize?: number
  fontFamily?: string
  fontWeight?: number | string
  lineHeight?: number
  characterSpacing?: number
  brightnessBoost?: number
  contrast?: number
  threshold?: number
  posterize?: number
  dither?: "none" | "floyd-steinberg" | "bayer"
  ditherStrength?: number
  flowSpeed?: number
  flowDirection?: number
  flowStrength?: number
  flowFrequency?: number
  mouseRadius?: number
  mouseStrength?: number
  mouseWaveSpeed?: number
  scale?: number
  fit?: "cover" | "contain" | "stretch"
  colors?: string[]
  colorMode?: "gradient" | "source"
  backgroundColor?: string
  invert?: boolean
  glitchIntensity?: number
  glitchFrequency?: number
  revealDuration?: number
}

export type AsciiPresetProps = Omit<AsciiEffectProps, "variant">

const IMAGE_COLORS = ["#f4f4f5", "#a1a1aa"]
const FLOW_COLORS = ["#e2e8f0", "#67e8f9", "#818cf8"]
const GLITCH_COLORS = ["#ecfccb", "#a3e635", "#22d3ee"]

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function parseHex(color: string) {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color)
  return match
    ? [Number.parseInt(match[1]!, 16), Number.parseInt(match[2]!, 16), Number.parseInt(match[3]!, 16)]
    : null
}

function gradientColor(colors: string[], amount: number) {
  if (colors.length < 2) return colors[0] ?? "#ffffff"

  const position = clamp(amount) * (colors.length - 1)
  const index = Math.min(Math.floor(position), colors.length - 2)
  const mix = position - index
  const from = parseHex(colors[index]!)
  const to = parseHex(colors[index + 1]!)
  if (!from || !to) return colors[Math.round(position)] ?? colors[0]!

  return `rgb(${from.map((channel, i) => Math.round(channel + (to[i]! - channel) * mix)).join(",")})`
}

export function AsciiEffect({
  imageSrc,
  liveFrame,
  pointerTarget,
  alt = "ASCII rendering",
  variant = "image",
  chars = " .:-=+*#%@",
  fontSize = 9,
  edgeFade = 0,
  fontFamily = "Arial, Helvetica, sans-serif",
  fontWeight = 400,
  lineHeight = 1,
  characterSpacing = 1,
  brightnessBoost = 2.2,
  contrast = 1.1,
  threshold = 0.06,
  posterize = 32,
  dither = "floyd-steinberg",
  ditherStrength = 0.8,
  flowSpeed = 0.22,
  flowDirection = 0,
  flowStrength = 12,
  flowFrequency = 0.018,
  mouseRadius = 150,
  mouseStrength = 22,
  mouseWaveSpeed = 1.2,
  scale = 1.15,
  fit = "cover",
  colors = IMAGE_COLORS,
  colorMode = "gradient",
  backgroundColor = "#07090d",
  invert = false,
  glitchIntensity = 0.65,
  glitchFrequency = 1.4,
  revealDuration = 1400,
  className,
  ...props
}: AsciiEffectProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, active: false })

  useLayoutEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas || chars.length === 0) return

    const context = canvas.getContext("2d")
    const sampleCanvas = document.createElement("canvas")
    const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true })
    if (!context || !sampleContext) return

    // A softened copy of the live alpha mask controls the ink outside the silhouette.
    const fadeContext = edgeFade > 0
      ? document.createElement("canvas").getContext("2d", { willReadFrequently: true })
      : null
    const palette = Array.from({ length: 256 }, (_, i) => gradientColor(colors, i / 255))
    const image = new Image()
    image.crossOrigin = "anonymous"
    let frame = 0
    let pixelRatio = 0
    let width = 0
    let height = 0
    let startedAt = 0
    let nextGlitchAt = 0
    let glitchUntil = 0
    let glitchBands = new Map<number, number>()
    let loaded = false
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")

    const resize = () => {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (width === rect.width && height === rect.height && pixelRatio === dpr) return
      pixelRatio = dpr
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (loaded && !liveFrame) draw(performance.now())
    }

    const updateGlitch = (now: number, rows: number) => {
      if (variant !== "glitch" || motionPreference.matches || glitchFrequency <= 0 || now < nextGlitchAt) return

      glitchBands = new Map()
      const bandCount = Math.max(1, Math.round(clamp(glitchIntensity) * 4))
      for (let band = 0; band < bandCount; band++) {
        const start = Math.floor(Math.random() * rows)
        const size = 1 + Math.floor(Math.random() * 3)
        const offset = (Math.random() - 0.5) * fontSize * 12 * clamp(glitchIntensity)
        for (let row = start; row < Math.min(rows, start + size); row++) glitchBands.set(row, offset)
      }
      glitchUntil = now + 70 + 90 * clamp(glitchIntensity)
      nextGlitchAt = now + 1000 / glitchFrequency
    }

    const draw = (now: number, source: HTMLCanvasElement | HTMLImageElement = image) => {
      if ((!loaded && !liveFrame) || width === 0 || height === 0) return

      pointer.current.x += (pointer.current.targetX - pointer.current.x) * 0.08
      pointer.current.y += (pointer.current.targetY - pointer.current.y) * 0.08

      const cellHeight = Math.max(2, fontSize * Math.max(0.5, lineHeight))
      context.font = `${fontWeight} ${fontSize}px ${fontFamily}`
      const cellWidth = Math.max(2, context.measureText("M").width * Math.max(0.5, characterSpacing))
      const columns = Math.ceil(width / cellWidth) + 2
      const rows = Math.ceil(height / cellHeight) + 2
      const radians = flowDirection * Math.PI / 180
      const directionX = Math.cos(radians)
      const directionY = Math.sin(radians)
      if (sampleCanvas.width !== columns) sampleCanvas.width = columns
      if (sampleCanvas.height !== rows) sampleCanvas.height = rows

      const sourceWidth = source instanceof HTMLCanvasElement ? source.width : source.naturalWidth
      const sourceHeight = source instanceof HTMLCanvasElement ? source.height : source.naturalHeight
      const imageScale = fit === "stretch"
        ? 1
        : (fit === "contain"
            ? Math.min(width / sourceWidth, height / sourceHeight)
            : Math.max(width / sourceWidth, height / sourceHeight)) * Math.max(0.1, scale)
      const drawWidth = fit === "stretch" ? width / cellWidth : sourceWidth * imageScale / cellWidth
      const drawHeight = fit === "stretch" ? height / cellHeight : sourceHeight * imageScale / cellHeight
      sampleContext.clearRect(0, 0, columns, rows)
      sampleContext.drawImage(
        source,
        (columns - drawWidth) / 2,
        (rows - drawHeight) / 2,
        drawWidth,
        drawHeight,
      )

      let fadePixels: Uint8ClampedArray | undefined
      if (fadeContext) {
        const mask = fadeContext.canvas
        if (mask.width !== columns || mask.height !== rows) {
          mask.width = columns
          mask.height = rows
        }
        fadeContext.clearRect(0, 0, columns, rows)
        fadeContext.filter = `blur(${edgeFade / (2 * cellHeight)}px)`
        fadeContext.drawImage(sampleCanvas, 0, 0)
        fadePixels = fadeContext.getImageData(0, 0, columns, rows).data
      }
      const pixels = sampleContext.getImageData(0, 0, columns, rows).data
      const steps = Math.max(2, Math.round(posterize))
      const luminanceField = new Float32Array(columns * rows)
      for (let index = 0; index < luminanceField.length; index++) {
        const pixel = index * 4
        const alpha = pixels[pixel + 3]! / 255
        let luminance = (pixels[pixel]! * 0.2126 + pixels[pixel + 1]! * 0.7152 + pixels[pixel + 2]! * 0.0722) / 255
        luminance = clamp((luminance - 0.5) * Math.max(0, contrast) + 0.5)
        luminance = clamp(luminance * brightnessBoost * alpha)
        luminanceField[index] = luminance <= threshold ? 0 : (luminance - threshold) / Math.max(0.001, 1 - threshold)
      }

      if (dither === "floyd-steinberg") {
        for (let row = 0; row < rows; row++) {
          for (let column = 0; column < columns; column++) {
            const index = row * columns + column
            const oldValue = clamp(luminanceField[index]!)
            const quantized = Math.round(oldValue * (steps - 1)) / (steps - 1)
            const value = oldValue + (quantized - oldValue) * clamp(ditherStrength)
            const error = oldValue - value
            luminanceField[index] = value
            if (column + 1 < columns) luminanceField[index + 1]! += error * 7 / 16
            if (row + 1 < rows) {
              if (column > 0) luminanceField[index + columns - 1]! += error * 3 / 16
              luminanceField[index + columns]! += error * 5 / 16
              if (column + 1 < columns) luminanceField[index + columns + 1]! += error / 16
            }
          }
        }
      } else if (dither === "bayer") {
        const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
        for (let row = 0; row < rows; row++) {
          for (let column = 0; column < columns; column++) {
            const index = row * columns + column
            const offset = (matrix[(row % 4) * 4 + column % 4]! / 16 - 0.5) * clamp(ditherStrength) / 4
            luminanceField[index] = clamp(luminanceField[index]! + offset)
          }
        }
      } else {
        for (let index = 0; index < luminanceField.length; index++) {
          luminanceField[index] = Math.round(clamp(luminanceField[index]!) * (steps - 1)) / (steps - 1)
        }
      }

      const reveal = variant === "glitch" && !motionPreference.matches && revealDuration > 0
        ? clamp((now - startedAt) / revealDuration)
        : 1

      updateGlitch(now, rows)
      if (now > glitchUntil) glitchBands.clear()

      context.clearRect(0, 0, width, height)
      context.fillStyle = backgroundColor
      context.fillRect(0, 0, width, height)
      context.textBaseline = "top"

      for (let row = 0; row < rows; row++) {
        const rowOffset = glitchBands.get(row) ?? 0
        for (let column = 0; column < columns; column++) {
          const dx = column / Math.max(1, columns - 1) - 0.5
          const dy = row / Math.max(1, rows - 1) - 0.5
          if (Math.hypot(dx, dy) > reveal * 0.72) continue

          let sourceColumn = column
          let sourceRow = row
          let mouseInfluence = 0
          if (variant === "flow" && !motionPreference.matches) {
            const x = column * cellWidth
            const y = row * cellHeight
            const phase = (x * directionX + y * directionY) * flowFrequency + now * flowSpeed * Math.PI * 0.002
            const crossPhase = (-x * directionY + y * directionX) * flowFrequency * 0.65
            const drift = (Math.sin(phase) + Math.sin(phase * 0.61 + crossPhase) * 0.45) * flowStrength
            let mouseDisplacement = 0

            if (pointer.current.active && mouseRadius > 0 && mouseStrength > 0) {
              const mouseX = x - pointer.current.x
              const mouseY = y - pointer.current.y
              const distance = Math.hypot(mouseX, mouseY)
              mouseInfluence = clamp(1 - distance / mouseRadius)
              if (distance > 0 && mouseInfluence > 0) {
                const ripple = Math.sin(distance * 0.055 - now * mouseWaveSpeed * Math.PI * 0.002)
                mouseDisplacement = mouseInfluence ** 2 * mouseStrength * ripple
                sourceColumn -= mouseX / distance * mouseDisplacement / cellWidth
                sourceRow -= mouseY / distance * mouseDisplacement / cellHeight
              }
            }

            sourceColumn -= directionX * drift / cellWidth
            sourceRow -= directionY * drift / cellHeight
          }

          const sampledColumn = Math.round(clamp(sourceColumn, 0, columns - 1))
          const sampledRow = Math.round(clamp(sourceRow, 0, rows - 1))
          const sampleIndex = sampledRow * columns + sampledColumn
          const pixel = sampleIndex * 4
          if (pixels[pixel + 3] === 0) {
            const coverage = fadePixels?.[pixel + 3] ?? 0
            if (coverage < 2) continue
            const fade = Math.min(1, coverage / 128)
            // Stable per-cell grain thins the outer glyphs without frame-to-frame flicker.
            const seed = Math.imul(column + 1, 374761393) ^ Math.imul(row + 1, 668265263)
            const grain = (Math.imul(seed ^ (seed >>> 13), 1274126177) >>> 0) / 4294967296
            if (grain > 0.18 + 0.78 * fade) continue
            const glyph = chars[Math.min(chars.length - 1, Math.ceil(fade * (chars.length - 1) * (0.45 + grain * 0.55)))]
            context.fillStyle = palette[180]!
            context.globalAlpha = 0.64 * Math.sqrt(fade)
            context.fillText(glyph!, (column - 1) * cellWidth + rowOffset, (row - 1) * cellHeight)
            context.globalAlpha = 1
            continue
          }
          let luminance = clamp(luminanceField[sampleIndex]! + mouseInfluence * 0.08)
          if (invert) luminance = 1 - luminance

          const character = chars[Math.min(chars.length - 1, Math.floor(luminance * (chars.length - 1)))]
          if (!character?.trim()) continue

          context.fillStyle = colorMode === "source"
            ? `rgb(${pixels[pixel]}, ${pixels[pixel + 1]}, ${pixels[pixel + 2]})`
            : palette[Math.round(luminance * 255)]!
          context.fillText(character, column * cellWidth - cellWidth + rowOffset, row * cellHeight - cellHeight)
        }
      }
    }

    const animate = (now: number) => {
      draw(now)
      if (!motionPreference.matches && variant !== "image") frame = requestAnimationFrame(animate)
    }

    const start = () => {
      if (loaded) return
      loaded = true
      startedAt = performance.now()
      resize()
      if (!motionPreference.matches && variant !== "image") frame = requestAnimationFrame(animate)
    }
    if (liveFrame) {
      resize()
      liveFrame.current = (source, now) => draw(now, source)
    } else if (imageSrc) {
      image.onload = start
      image.src = imageSrc
      if (image.complete && image.naturalWidth) start()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(container)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      if (liveFrame) liveFrame.current = null
      image.onload = null
    }
  }, [backgroundColor, brightnessBoost, characterSpacing, chars, colorMode, colors, contrast, dither, ditherStrength, edgeFade, fit, flowDirection, flowFrequency, flowSpeed, flowStrength, fontFamily, fontSize, fontWeight, glitchFrequency, glitchIntensity, imageSrc, liveFrame, invert, lineHeight, mouseRadius, mouseStrength, mouseWaveSpeed, posterize, revealDuration, scale, threshold, variant])

  useEffect(() => {
    const target = pointerTarget?.current ?? containerRef.current
    if (!target || variant !== "flow") return

    const track = (event: PointerEvent) => {
      const rect = target.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (!pointer.current.active) Object.assign(pointer.current, { x, y })
      Object.assign(pointer.current, { active: true, targetX: x, targetY: y })
    }
    const reset = () => { pointer.current.active = false }
    const release = (event: PointerEvent) => { if (event.pointerType !== "mouse") reset() }
    target.addEventListener("pointermove", track)
    target.addEventListener("pointerdown", track)
    target.addEventListener("pointerleave", reset)
    target.addEventListener("pointercancel", reset)
    target.addEventListener("pointerup", release)
    return () => {
      reset()
      target.removeEventListener("pointermove", track)
      target.removeEventListener("pointerdown", track)
      target.removeEventListener("pointerleave", reset)
      target.removeEventListener("pointercancel", reset)
      target.removeEventListener("pointerup", release)
    }
  }, [pointerTarget, variant])

  return (
    <div
      ref={containerRef}
      className={className}
      {...props}
    >
      <canvas ref={canvasRef} role="img" aria-label={alt} className="block size-full" />
    </div>
  )
}

export function AsciiImage(props: AsciiPresetProps) {
  return <AsciiEffect {...props} variant="image" colors={props.colors ?? IMAGE_COLORS} />
}

export function AsciiFlow(props: AsciiPresetProps) {
  return <AsciiEffect {...props} variant="flow" colors={props.colors ?? FLOW_COLORS} />
}

export function AsciiGlitch(props: AsciiPresetProps) {
  return <AsciiEffect {...props} variant="glitch" colors={props.colors ?? GLITCH_COLORS} />
}
