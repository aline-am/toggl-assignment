'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/** Renders children at a fixed logical size and scales them to fit the available space. */
export function ScaledFrame({
  width,
  height,
  className,
  children,
}: {
  width: number
  height: number
  className?: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect
      setScale(Math.min(w / width, h / height, 1))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [width, height])

  return (
    <div ref={ref} className={cn('flex items-center justify-center overflow-hidden', className)}>
      <div style={{ width: width * scale, height: height * scale }} className={scale === 0 ? 'invisible' : undefined}>
        <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
      </div>
    </div>
  )
}
