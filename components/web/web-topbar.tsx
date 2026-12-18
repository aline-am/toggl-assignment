'use client'

import { useEffect, useState } from 'react'
import {
  ArrowUp,
  Calendar,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Hash,
  LayoutGrid,
  List,
  PanelRight,
  Play,
  Plus,
  Settings,
  Smartphone,
  Square,
  TriangleAlert,
} from 'lucide-react'
import { fmtClock, fmtDur } from '@/lib/format'
import { minutesForWeek } from '@/lib/layout'
import { useScenario } from '@/lib/store'
import { cn } from '@/lib/utils'

function SyncPill() {
  const { sync } = useScenario()
  const [fromPhone, setFromPhone] = useState(false)

  useEffect(() => {
    if (!sync || sync.source !== 'phone') return
    setFromPhone(true)
    const t = setTimeout(() => setFromPhone(false), 6500)
    return () => clearTimeout(t)
  }, [sync])

  return (
    <span
      role="status"
      className={cn(
        'flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium transition-colors',
        fromPhone ? 'bg-secondary text-primary' : 'text-muted-foreground',
      )}
    >
      <Smartphone className="size-3.5" aria-hidden="true" />
      {fromPhone ? 'Updated from iPhone' : 'Synced'}
      <Check className="size-3.5" aria-hidden="true" />
    </span>
  )
}

export function WebTopbar({ onStopRequest }: { onStopRequest: () => void }) {
  const { snap, nowSec } = useScenario()
  const running = snap.entries.find((e) => e.kind === 'logged' && e.end === null)

  return (
    <div className="flex h-16 shrink-0 items-center gap-3 px-6">
      {running ? (
        <p className="flex-1 truncate text-[22px] font-medium">{running.description}</p>
      ) : (
        <p className="flex-1 truncate text-[22px] font-medium text-foreground/60">What are you working on?</p>
      )}
      <SyncPill />
      {running ? (
        <span className="flex h-10 items-center gap-2 rounded-lg px-3 text-[15px] font-medium text-project">
          <span className="size-2 rounded-full bg-project" aria-hidden="true" />
          {running.project}
        </span>
      ) : (
        <span className="flex h-10 items-center gap-2 rounded-lg border border-dashed px-3 text-[15px] text-foreground/80">
          <Plus className="size-4 rounded bg-muted p-0.5" aria-hidden="true" />
          Project or task
        </span>
      )}
      <span className="flex h-10 items-center gap-2 rounded-lg border border-dashed px-3 text-[15px] text-foreground/80">
        <Hash className="size-4 rounded bg-muted p-0.5" aria-hidden="true" />
        Tags
      </span>
      <DollarSign className="size-5 text-muted-foreground" aria-hidden="true" />
      <ArrowUp className="size-5 text-foreground/70" aria-hidden="true" />
      <span className={cn('w-28 text-right text-[22px] tabular-nums', running && 'text-warning')}>
        {running ? fmtClock(nowSec - running.start * 60) : '0:00:00'}
      </span>
      {running ? (
        <button
          type="button"
          onClick={onStopRequest}
          aria-label="Stop timer"
          className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_0_4px_var(--secondary)] transition-transform hover:scale-105"
        >
          <Square className="size-4 fill-current" aria-hidden="true" />
        </button>
      ) : (
        <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_0_4px_var(--secondary)]">
          <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
        </span>
      )}
    </div>
  )
}

export function Toolbar({
  panelOpen,
  panelAvailable,
  onTogglePanel,
}: {
  panelOpen: boolean
  panelAvailable: boolean
  onTogglePanel: () => void
}) {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between gap-3 px-6 pb-2">
      <div className="flex h-10 w-[270px] items-center justify-between rounded-lg border px-2">
        <ChevronLeft className="size-4" aria-hidden="true" />
        <span className="flex items-center gap-2 text-[15px]">
          <Calendar className="size-4" aria-hidden="true" />
          This week <span className="text-muted-foreground">•</span> W51
        </span>
        <ChevronRight className="size-4" aria-hidden="true" />
      </div>
      <div className="flex items-center gap-2">
        <span className="flex h-10 w-28 items-center justify-between rounded-lg border px-3 text-[15px] font-medium">
          Week
          <ChevronDown className="size-4" aria-hidden="true" />
        </span>
        <div className="flex h-10 items-center overflow-hidden rounded-lg border">
          <span className="flex h-full items-center px-3">
            <Calendar className="size-4" aria-hidden="true" />
          </span>
          <span className="flex h-full items-center gap-2 bg-secondary px-3 text-[15px] font-medium text-primary">
            <CalendarDays className="size-4" aria-hidden="true" />
            Split
          </span>
          <span className="flex h-full items-center px-3">
            <List className="size-4" aria-hidden="true" />
          </span>
          <span className="flex h-full items-center px-3">
            <LayoutGrid className="size-4" aria-hidden="true" />
          </span>
        </div>
        <Settings className="mx-1 size-[18px]" aria-hidden="true" />
        {panelAvailable && (
        <button
          type="button"
          onClick={onTogglePanel}
          aria-pressed={panelOpen}
          aria-label={panelOpen ? 'Hide review panel' : 'Show review panel'}
          className={cn(
            'flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-secondary hover:text-primary',
            panelOpen && 'bg-secondary text-primary',
          )}
        >
          <PanelRight className="size-[18px]" aria-hidden="true" />
        </button>
        )}
      </div>
    </div>
  )
}

export function SummaryBar({ panelOpen, onReview }: { panelOpen: boolean; onReview: () => void }) {
  const { snap, nowMin, issues } = useScenario()
  const logged = minutesForWeek(snap.entries, nowMin, 'logged')
  const planned = minutesForWeek(snap.entries, nowMin, 'planned')

  return (
    <div className="flex h-11 shrink-0 items-center gap-3 border-y bg-muted px-6 text-[14px]">
      <span className="text-foreground/80">Logged</span>
      <span className="h-1.5 rounded-full bg-project" style={{ flexGrow: Math.max(logged, 1) }} aria-hidden="true" />
      <span className="font-medium tabular-nums text-project">{fmtDur(logged)}</span>
      <span className="ml-3 text-foreground/80">Planned</span>
      <span className="h-1.5 rounded-full bg-project/80" style={{ flexGrow: Math.max(planned, 1) }} aria-hidden="true" />
      <span className="font-medium tabular-nums">{fmtDur(planned)}</span>
      {!panelOpen && issues.length > 0 && (
        <button
          type="button"
          onClick={onReview}
          className="flex h-7 items-center gap-1.5 rounded-full bg-warning-soft px-3 text-[13px] font-medium text-warning hover:underline"
        >
          <TriangleAlert className="size-3.5" aria-hidden="true" />
          Review Thursday
        </button>
      )}
      <span className="ml-3 flex items-center gap-1 text-foreground/80">
        View reports <ChevronRight className="size-4" aria-hidden="true" />
      </span>
    </div>
  )
}
