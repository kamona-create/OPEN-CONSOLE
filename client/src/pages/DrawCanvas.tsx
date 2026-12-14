import { useEffect, useRef } from 'react'
import type { Stroke } from '../../../shared/types'

type Props = {
  strokes: Stroke[]
  drawable?: boolean
  onStroke?: (stroke: Stroke) => void
  className?: string
}

function paint(ctx: CanvasRenderingContext2D, strokes: Stroke[], current: Stroke | null, w: number, h: number) {
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.restore()

  ctx.save()
  const dpr = window.devicePixelRatio || 1
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = '#fffdf8'
  ctx.fillRect(0, 0, w, h)

  const all = current ? [...strokes, current] : strokes
  for (const stroke of all) {
    if (stroke.points.length < 1) continue
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = stroke.width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    const first = stroke.points[0]!
    ctx.moveTo(first[0] * w, first[1] * h)
    for (let i = 1; i < stroke.points.length; i += 1) {
      const p = stroke.points[i]!
      ctx.lineTo(p[0] * w, p[1] * h)
    }
    if (stroke.points.length === 1) {
      ctx.fillStyle = stroke.color
      ctx.beginPath()
      ctx.arc(first[0] * w, first[1] * h, stroke.width / 2, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.stroke()
    }
  }
  ctx.restore()
}

export default function DrawCanvas({ strokes, drawable = false, onStroke, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const pointsRef = useRef<Array<[number, number]>>([])
  const drawingRef = useRef(false)
  const lastSentAtRef = useRef(0)
  const colorRef = useRef('#1c1a17')
  const widthRef = useRef(5)
  const strokesRef = useRef(strokes)
  strokesRef.current = strokes

  function redraw() {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(100, Math.floor(rect.width))
    const h = Math.max(100, Math.floor(rect.height))
    const dpr = window.devicePixelRatio || 1
    const nextW = Math.floor(w * dpr)
    const nextH = Math.floor(h * dpr)
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW
      canvas.height = nextH
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const current =
      pointsRef.current.length > 0
        ? { color: colorRef.current, width: widthRef.current, points: pointsRef.current }
        : null
    paint(ctx, strokesRef.current, current, w, h)
  }

  useEffect(() => {
    redraw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const ro = new ResizeObserver(() => redraw())
    ro.observe(wrap)
    window.addEventListener('resize', redraw)
    redraw()
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', redraw)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function localPoint(e: React.PointerEvent<HTMLCanvasElement>): [number, number] | null {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    return [
      Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    ]
  }

  function flushChunk(final: boolean) {
    const points = pointsRef.current
    if (points.length === 0) return
    // For a single-point dot, only emit on final.
    if (!final && points.length < 2) return
    onStroke?.({ color: colorRef.current, width: widthRef.current, points: [...points] })
    // Keep last point so the next segment connects smoothly.
    pointsRef.current = final ? [] : [points[points.length - 1]!]
    lastSentAtRef.current = Date.now()
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawable) return
    const p = localPoint(e)
    if (!p) return
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    drawingRef.current = true
    pointsRef.current = [p]
    lastSentAtRef.current = Date.now()
    redraw()
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawable || !drawingRef.current) return
    const p = localPoint(e)
    if (!p) return
    pointsRef.current.push(p)
    const now = Date.now()
    if (now - lastSentAtRef.current > 60 && pointsRef.current.length >= 2) {
      flushChunk(false)
    }
    redraw()
  }

  function finish() {
    if (!drawable || !drawingRef.current) return
    drawingRef.current = false
    flushChunk(true)
    pointsRef.current = []
    redraw()
  }

  return (
    <div className={`draw-wrap ${className ?? ''}`} ref={wrapRef}>
      {drawable ? (
        <div className="draw-tools">
          {['#1c1a17', '#e85d4a', '#1f7a6a', '#2f6fed', '#f2a93b'].map((color) => (
            <button
              key={color}
              type="button"
              className="color-swatch"
              style={{ background: color }}
              aria-label={color}
              onClick={() => {
                colorRef.current = color
              }}
            />
          ))}
          <input
            className="width-range"
            type="range"
            min={2}
            max={16}
            defaultValue={5}
            onChange={(e) => {
              widthRef.current = Number(e.target.value)
            }}
          />
        </div>
      ) : null}
      <canvas
        ref={canvasRef}
        className={`draw-canvas ${drawable ? 'drawable' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerLeave={finish}
        onPointerCancel={finish}
      />
    </div>
  )
}

