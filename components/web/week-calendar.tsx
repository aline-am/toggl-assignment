'use client'

import { useEffect, useRef, useState } from 'react'
import { Minus, Play, Plus, TriangleAlert, X } from 'lucide-react'
import { fmtClock, fmtDur, fmtHour, fmtTime } from '@/lib/format'
import { applyOption, type Issue, type IssueKind } from '@/lib/issues'
import { minutesForDay, segmentsForDay, type Segment } from '@/lib/layout'
import { DAY, TODAY_INDEX, WEEK, YESTERDAY_INDEX } from '@/lib/scenario'
import { useScenario } from '@/lib/store'
import { cn } from '@/lib/utils'

const HOUR = 64

const px = (min: number) => (min / 60) * HOUR

function DayHeader() {
  const { snap, nowMin, issues } = useScenario()
  return (
    <div className="flex h-14 shrink-0 border-b">
      <div className="flex w-16 shrink-0 items-center justify-center gap-3 text-muted-foreground">
        <Minus className="size-4" aria-hidden="true" />
        <Plus className="size-4" aria-hidden="true" />
      </div>
      {WEEK.map((d, i) => {
        const logged = minutesForDay(snap.entries, i, nowMin, 'logged')
        const planned = minutesForDay(snap.entries, i, nowMin, 'planned')
        const isToday = i === TODAY_INDEX
        const spillsIntoDay = issues.some(
          (issue) =>
            issue.kind === 'running' &&
            snap.entries.some((e) => issue.entryIds.includes(e.id) && (e.end ?? nowMin) > i * DAY && e.start < i * DAY),
        )
        const flagged = (i === YESTERDAY_INDEX && issues.length > 0) || spillsIntoDay
        return (
          <div key={d.date} className="flex min-w-0 flex-1 items-center gap-2 border-l pl-3">
            <span
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-full text-[24px]',
                isToday && 'bg-secondary text-primary',
              )}
            >
              {d.date}
            </span>
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="text-[14px]">{d.short}</span>
              <span className="flex items-center gap-1 truncate text-[12px] tabular-nums">
                {flagged && <TriangleAlert className="size-3 shrink-0 text-warning" aria-label="Needs review" />}
                {logged === 0 && planned === 0 ? (
                  <span className="text-project/70">– / –</span>
                ) : (
                  <>
                    <span className={flagged ? 'text-warning' : 'text-project'}>{fmtDur(logged)}</span>
                    <span className="text-muted-foreground">/</span>
                    <span>{fmtDur(planned)}</span>
                  </>
                )}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function LoggedBlock({
  seg,
  flagged,
  onClick,
}: {
  seg: Segment
  flagged: boolean
  onClick?: () => void
}) {
  const { nowSec } = useScenario()
  const height = px(seg.end - seg.start)
  const style = {
    top: px(seg.start % DAY),
    height: Math.max(height - 2, 14),
    left: `calc(${(seg.lane / seg.lanes) * 100}% + 2px)`,
    width: `calc(${100 / seg.lanes}% - 4px)`,
  }
  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className={cn(
        'absolute flex flex-col items-start overflow-hidden rounded-md bg-project px-1.5 py-1 text-left text-[11px] font-semibold leading-tight text-primary-foreground transition-[box-shadow,opacity] animate-in fade-in',
        flagged && 'ring-2 ring-warning ring-offset-1',
        onClick ? 'cursor-pointer hover:opacity-90' : 'cursor-default',
      )}
    >
      <span className="w-full truncate">{seg.entry.description}</span>
      {height > 34 && <span className="w-full truncate font-normal opacity-85">{seg.entry.project}</span>}
      {seg.running && height > 50 && (
        <span className="mt-1 flex items-center gap-1 font-normal tabular-nums">
          <span className="size-1.5 animate-pulse rounded-full bg-primary-foreground" aria-hidden="true" />
          {fmtClock(nowSec - seg.entry.start * 60)}
        </span>
      )}
    </button>
  )
}

function FillConfirm({
  gap,
  top,
  onCancel,
  onReview,
  onConfirm,
}: {
  gap: Issue
  top: number
  onCancel: () => void
  onReview: () => void
  onConfirm: () => void
}) {
  const option = gap.options.find((o) => o.recommended) ?? gap.options[0]
  const confirmRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    confirmRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div
      role="dialog"
      aria-labelledby="fill-confirm-title"
      className="absolute left-[calc(200%+8px)] z-30 flex w-64 flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground shadow-lg animate-in fade-in zoom-in-95"
      style={{ top }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {fmtDur(gap.end - gap.start)} untracked
          </span>
          <h3 id="fill-confirm-title" className="text-[14px] font-semibold leading-snug text-pretty">
            {option.label}?
          </h3>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close"
          className="-mr-1 -mt-1 rounded-md p-1 text-muted-foreground hover:text-accent focus-visible:text-accent"
        >
          <X className="size-4" />
        </button>
      </div>
      <p className="text-[12px] leading-relaxed text-muted-foreground">
        {fmtTime(gap.start)}–{fmtTime(gap.end)} will be logged exactly as you planned it. You can change it later.
      </p>
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 whitespace-nowrap rounded-lg border px-3 py-1.5 text-[12px] font-medium hover:text-accent focus-visible:text-accent"
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className="flex-1 whitespace-nowrap rounded-lg bg-primary px-3 py-1.5 text-[12px] font-semibold text-primary-foreground hover:opacity-90"
          >
            Fill as planned
          </button>
        </div>
        <button
          type="button"
          onClick={onReview}
          className="self-center text-[12px] font-medium text-muted-foreground hover:text-accent focus-visible:text-accent"
        >
          See other options
        </button>
      </div>
    </div>
  )
}

function DayColumn({ index, onIssueClick }: { index: number; onIssueClick: (k: IssueKind) => void }) {
  const { snap, nowMin, issues, commit } = useScenario()
  const [confirmGap, setConfirmGap] = useState<Issue | null>(null)
  const logged = segmentsForDay(snap.entries, index, nowMin, 'logged')
  const planned = segmentsForDay(snap.entries, index, nowMin, 'planned')
  const dayStart = index * DAY
  const dayIssues = index === YESTERDAY_INDEX ? issues : []
  const overlap = dayIssues.find((i) => i.kind === 'overlap')
  const gaps = dayIssues.filter((i) => i.kind === 'gap')
  const flaggedIds = new Set(dayIssues.flatMap((i) => i.entryIds))
  const isToday = index === TODAY_INDEX
  const nowTop = px(nowMin - dayStart)

  return (
    <div
      className="relative min-w-0 flex-1 border-l"
      style={{
        backgroundImage: 'linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
        backgroundSize: `100% ${HOUR}px`,
      }}
    >
      <div className="absolute inset-y-0 left-1/2 right-0 bg-grid/80" aria-hidden="true" />
      <div className="absolute inset-y-0 left-0 right-1/2">
        {logged.map((seg) => {
          const kind = dayIssues.find((i) => i.entryIds.includes(seg.entry.id))?.kind
          return (
            <LoggedBlock
              key={seg.entry.id}
              seg={seg}
              flagged={flaggedIds.has(seg.entry.id)}
              onClick={kind ? () => onIssueClick(kind) : undefined}
            />
          )
        })}
        {overlap && (
          <button
            type="button"
            onClick={() => onIssueClick('overlap')}
            aria-label="Overlapping time, review"
            className="absolute inset-x-0 z-10 border-y border-warning"
            style={{
              top: px(overlap.start - dayStart),
              height: px(overlap.end - overlap.start),
              backgroundImage:
                'repeating-linear-gradient(135deg, color-mix(in srgb, var(--warning) 55%, transparent) 0 4px, transparent 4px 8px)',
            }}
          />
        )}
        {gaps.map((gap) => (
          <button
            key={gap.id}
            type="button"
            onClick={() => setConfirmGap(confirmGap?.id === gap.id ? null : gap)}
            aria-label={`${fmtDur(gap.end - gap.start)} untracked, review`}
            aria-expanded={confirmGap?.id === gap.id}
            className="absolute inset-x-0.5 flex flex-col items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-warning bg-warning-soft px-0.5 text-center text-[10px] font-semibold leading-tight text-warning transition-colors hover:bg-warning/15"
            style={{ top: px(gap.start - dayStart), height: px(gap.end - gap.start) - 2 }}
          >
            <span className="whitespace-nowrap">{fmtDur(gap.end - gap.start)}</span>
            <span>untracked</span>
          </button>
        ))}
        {confirmGap && (
          <FillConfirm
            gap={confirmGap}
            top={px(confirmGap.start - dayStart)}
            onCancel={() => setConfirmGap(null)}
            onReview={() => {
              setConfirmGap(null)
              onIssueClick('gap')
            }}
            onConfirm={() => {
              const option = confirmGap.options.find((o) => o.recommended) ?? confirmGap.options[0]
              commit('web', 'Gap filled from your plan', applyOption(snap, confirmGap, option.id))
              setConfirmGap(null)
            }}
          />
        )}
      </div>
      <div className="absolute inset-y-0 left-1/2 right-0">
        {planned.map((seg) => (
          <div
            key={seg.entry.id}
            className="absolute inset-x-0.5 overflow-hidden rounded-md border border-project/25 bg-project-soft px-1.5 py-1 text-[11px] font-semibold leading-tight text-project"
            style={{ top: px(seg.start - dayStart), height: px(seg.end - seg.start) - 2 }}
          >
            <span className="block truncate">{seg.entry.description}</span>
          </div>
        ))}
      </div>
      {isToday && (
        <div className="absolute inset-x-0 z-20 h-0.5 bg-primary" style={{ top: nowTop }} aria-hidden="true">
          <span className="absolute -left-2 -top-[7px] flex size-4 items-center justify-center rounded-full bg-primary">
            <Play className="ml-px size-2 fill-primary-foreground text-primary-foreground" />
          </span>
        </div>
      )}
    </div>
  )
}

export function WeekCalendar({ onIssueClick }: { onIssueClick: (k: IssueKind) => void }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = HOUR * 12 + 20
  }, [])

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <DayHeader />
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative flex" style={{ height: HOUR * 24 }}>
          <div className="relative w-16 shrink-0" aria-hidden="true">
            {Array.from({ length: 23 }, (_, i) => i + 1).map((h) => (
              <span
                key={h}
                className="absolute right-2 -translate-y-1/2 text-[11px] text-foreground/70"
                style={{ top: h * HOUR }}
              >
                {fmtHour(h)}
              </span>
            ))}
          </div>
          {WEEK.map((d, i) => (
            <DayColumn key={d.date} index={i} onIssueClick={onIssueClick} />
          ))}
        </div>
      </div>
    </div>
  )
}
