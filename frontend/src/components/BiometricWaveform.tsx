import { useEffect, useRef } from 'react'

interface BiometricWaveformProps {
  color?: string
  height?: number
  speed?: number
  amplitude?: number
}

export default function BiometricWaveform({
  color = '#10b981',
  height = 36,
  speed = 2,
  amplitude = 12,
}: BiometricWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let offset = 0

    const render = () => {
      offset += speed
      const w = canvas.width
      const h = canvas.height
      const midY = h / 2

      ctx.clearRect(0, 0, w, h)
      ctx.beginPath()
      ctx.lineWidth = 1.8
      ctx.strokeStyle = color
      ctx.shadowColor = color
      ctx.shadowBlur = 6

      for (let x = 0; x < w; x++) {
        // Create an ECG spike pattern periodically
        const pos = (x + offset) % 120
        let y = midY

        if (pos > 40 && pos < 46) {
          y = midY - amplitude * 0.3
        } else if (pos >= 46 && pos < 52) {
          y = midY + amplitude * 0.4
        } else if (pos >= 52 && pos < 60) {
          // Sharp QRS peak
          y = midY - amplitude * 1.5
        } else if (pos >= 60 && pos < 68) {
          y = midY + amplitude * 0.8
        } else if (pos >= 80 && pos < 95) {
          // T wave
          y = midY - amplitude * 0.5
        } else {
          y = midY + (Math.random() * 1.5 - 0.75)
        }

        if (x === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }

      ctx.stroke()
      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationFrameId)
    }
  }, [color, speed, amplitude])

  return (
    <canvas
      ref={canvasRef}
      width={140}
      height={height}
      className="w-full max-w-[150px] opacity-85"
    />
  )
}
