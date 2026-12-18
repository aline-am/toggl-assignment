'use client'

import { useEffect, useRef } from 'react'
import { fmtClock, fmtDur, fmtHour } from '@/lib/format'
import { segmentsForDay } from '@/lib/layout'
import { DAY } from '@/lib/scenario'
import { useScenario } from '@/lib/store'
import { cn } from '@/lib/utils'

const HOUR = 84
const px = (min: number) => (min / 60) * HOUR

export function PhoneTimeline({
  day,
  onSelect,
  onSelectRunning,
}: {
  day: number
  onSelect: (id: string) => void
  onSelectRunning: () => void
}) {
  const { snap, nowMin, nowSec, issues } = useScenario()
  const scrollRef = useRef<HTMLDivElement>(null)
  const dayStart = day * DAY

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = HOUR * 12 + 30
  }, [])

  const logged = segmentsForDay(snap.entries, day, nowMin, 'logged')
  const planned = segmentsForDay(snap.entries, day, nowMin, 'planned')
  const dayIssues = day === 3 ? issues : []
  const flagged = new Set(dayIssues.flatMap((i) => i.entryIds))
  const overlap = dayIssues.find((i) => i.kind === 'overlap')
  const gaps = dayIssues.filter((i) => i.kind === 'gap')

  return (
    <div ref={scrollRef} className="scrollbar-none min-h-0 flex-1 overflow-y-auto bg-muted">
      <div className="relative" style={{ height: HOUR * 24 + 160 }}>
        {Array.from({ length: 24 }, (_, h) => (
          <div key={h} className="absolute inset-x-0 flex items-center gap-3 px-6" style={{ top: h * HOUR - 10 }}>
            <span className="w-[72px] shrink-0 text-[14px] text-foreground/80">{h === 0 ? '' : fmtHour(h)}</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        ))}

        <div className="absolute inset-y-0 left-[96px] right-4">
          <div
            className="absolute inset-y-0 left-[65%] border-l-2 border-dotted border-muted-foreground/30"
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 right-[36%]">
            {logged.map((seg) => {
              const height = px(seg.end - seg.start)
              return (
                <button
                  key={seg.entry.id}
                  type="button"
                  onClick={() => (seg.running ? onSelectRunning() : onSelect(seg.entry.id))}
                  className={cn(
                    'absolute flex flex-col items-start overflow-hidden rounded-md border border-project/30 bg-project px-2 py-0.5 text-left text-[14px] font-medium leading-tight text-primary-foreground animate-in fade-in',
                    flagged.has(seg.entry.id) && 'ring-2 ring-warning ring-offset-1',
                  )}
                  style={{
                    top: px(seg.start - dayStart),
                    height: Math.max(height - 2, 18),
                    left: `calc(${(seg.lane / seg.lanes) * 100}% + 2px)`,
                    width: `calc(${100 / seg.lanes}% - 4px)`,
                  }}
                >
                  <span className="w-full truncate">{seg.entry.description}</span>
                  {seg.running && height > 50 && (
                    <span className="text-[12px] font-normal tabular-nums opacity-90">
                      {fmtClock(nowSec - seg.entry.start * 60)}
                    </span>
                  )}
                </button>
              )
            })}
            {overlap && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 border-y border-warning"
                style={{
                  top: px(overlap.start - dayStart),
                  height: px(overlap.end - overlap.start),
                  backgroundImage:
                    'repeating-linear-gradient(135deg, color-mix(in srgb, var(--warning) 55%, transparent) 0 4px, transparent 4px 8px)',
                }}
              />
            )}
            {gaps.map((gap) => (
              <div
                key={gap.id}
                className="absolute inset-x-0.5 flex items-center justify-center rounded-md border-2 border-dashed border-warning bg-warning-soft text-[13px] font-semibold text-warning"
                style={{ top: px(gap.start - dayStart), height: px(gap.end - gap.start) - 2 }}
              >
                {fmtDur(gap.end - gap.start)} untracked
              </div>
            ))}
          </div>
          <div className="absolute inset-y-0 left-[67%] right-0">
            {planned.map((seg) => (
              <button
                key={seg.entry.id}
                type="button"
                onClick={() => onSelect(seg.entry.id)}
                className="absolute inset-x-0 overflow-hidden rounded-md border border-project/30 bg-project-soft px-2 py-0.5 text-left text-[13px] font-medium leading-tight text-project"
                style={{ top: px(seg.start - dayStart), height: px(seg.end - seg.start) - 2 }}
              >
                {seg.entry.description}
              </button>
            ))}
          </div>
          {day === 4 && (
            <div className="absolute -left-1 right-0 z-10 h-0.5 bg-primary" style={{ top: px(nowMin - dayStart) }} aria-hidden="true">
              <span className="absolute -left-1 -top-[5px] size-3 rounded-full bg-primary" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
