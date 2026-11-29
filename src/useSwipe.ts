import { useRef } from 'react'

/** A sideways swipe at least this far (px), and mostly sideways, counts. */
const SWIPE_MIN = 50

/** Touch handlers that call onSwipe(1) for a swipe to the left (next) and onSwipe(-1) to the right (previous). */
export function useSwipe(onSwipe: (delta: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onTouchStart: (e: React.TouchEvent) => { const t = e.touches[0]; start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null },
    onTouchMove: (e: React.TouchEvent) => { if (e.touches.length > 1) start.current = null },
    onTouchEnd: (e: React.TouchEvent) => {
      const s = start.current
      start.current = null
      if (!s) return
      const t = e.changedTouches[0]
      const dx = t.clientX - s.x
      const dy = t.clientY - s.y
      if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx < 0 ? 1 : -1)
    },
  }
}
