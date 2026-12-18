'use client'

import { useEffect, useState } from 'react'
import {
  BatteryFull,
  CalendarDays,
  ChartColumn,
  Check,
  Clock,
  ListTodo,
  LoaderCircle,
  Plus,
  Settings,
  Signal,
  Sparkles,
  Square,
  Wifi,
} from 'lucide-react'
import { fmtClock, fmtDur, fmtPhoneClock } from '@/lib/format'
import { minutesForDay } from '@/lib/layout'
import { WEEK } from '@/lib/scenario'
import { useScenario } from '@/lib/store'
import { cn } from '@/lib/utils'
import { EntrySheet, StopSheet } from './phone-sheets'
import { PhoneTimeline } from './phone-timeline'

function StatusBar() {
  const { nowSec } = useScenario()
  return (
    <div className="flex h-[54px] shrink-0 items-center justify-between px-8 pt-2 text-[16px] font-semibold">
      <span className="w-14 tabular-nums">{fmtPhoneClock(nowSec)}</span>
      <span className="flex items-center gap-1.5" aria-hidden="true">
        <Signal className="size-4" />
        <Wifi className="size-4" />
        <BatteryFull className="size-5" />
      </span>
    </div>
  )
}

function SyncToast() {
  const { sync } = useScenario()
  const [phase, setPhase] = useState<'syncing' | 'done' | null>(null)

  useEffect(() => {
    if (!sync || sync.source !== 'web') return
    setPhase('syncing')
    const a = setTimeout(() => setPhase('done'), 800)
    const b = setTimeout(() => setPhase(null), 6600)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [sync])

  if (!phase || !sync) return null
  return (
    <div
      role="status"
      className="absolute left-1/2 top-[58px] z-40 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-4 py-2 text-[13px] font-medium text-background shadow-lg animate-in fade-in slide-in-from-top-2"
    >
      {phase === 'syncing' ? (
        <>
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Syncing…
        </>
      ) : (
        <>
          <Check className="size-4" aria-hidden="true" />
          {sync.message}
        </>
      )}
    </div>
  )
}

function ReminderPreview() {
  const { remindersOn } = useScenario()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!remindersOn) {
      setVisible(false)
      return
    }
    const a = setTimeout(() => setVisible(true), 900)
    const b = setTimeout(() => setVisible(false), 10500)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [remindersOn])

  if (!visible) return null
  return (
    <div
      role="status"
      className="absolute inset-x-3 top-[52px] z-40 flex gap-3 rounded-[22px] bg-background/95 p-3 shadow-xl ring-1 ring-border backdrop-blur animate-in fade-in slide-in-from-top-4"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-[16px] font-bold text-primary-foreground">
        t
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="flex justify-between text-[12px] text-muted-foreground">
          <span className="font-semibold uppercase tracking-wide">Toggl Track</span>
          <span>Preview</span>
        </p>
        <p className="text-[14px] font-semibold leading-snug">{'\u201CDesign sprint \u00B7 part 2\u201D ended at 5:00 PM'}</p>
        <p className="text-[13px] leading-snug text-foreground/80">Your timer is still running. Stop it at 5:00 PM?</p>
        <div className="mt-2 flex justify-end gap-2">
          <span className="rounded-full bg-muted px-3 py-1 text-[12px] font-medium">Keep running</span>
          <span className="rounded-full bg-primary px-3 py-1 text-[12px] font-semibold text-primary-foreground">Stop at 5:00 PM</span>
        </div>
      </div>
    </div>
  )
}

function RunningCard({ onStop }: { onStop: () => void }) {
  const { snap, nowSec, issues } = useScenario()
  const running = snap.entries.find((e) => e.kind === 'logged' && e.end === null)
  if (!running) return null
  const stale = issues.some((i) => i.kind === 'running')
  return (
    <div className="absolute inset-x-3 bottom-[92px] z-20 flex items-center gap-3 rounded-2xl bg-background p-3 pl-4 shadow-[0_6px_24px_rgba(44,19,56,0.18)] ring-1 ring-border">
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-[15px] font-semibold">{running.description}</p>
        <p className="flex items-center gap-1.5 text-[13px] text-project">
          <span className="size-2 rounded-full bg-project" aria-hidden="true" />
          {running.project}
        </p>
      </div>
      <span className={cn('text-[17px] font-semibold tabular-nums', stale && 'text-warning')}>
        {fmtClock(nowSec - running.start * 60)}
      </span>
      <button
        type="button"
        onClick={onStop}
        aria-label="Stop timer"
        className="flex size-11 items-center justify-center rounded-full bg-[#d4573f] text-primary-foreground shadow-[0_0_0_4px_#f6ddd7]"
      >
        <Square className="size-4 fill-current" aria-hidden="true" />
      </button>
    </div>
  )
}

const TABS = [
  { label: 'Timer', icon: Clock },
  { label: 'Calendar', icon: CalendarDays },
  { label: 'Tasks', icon: ListTodo },
  { label: 'Reports', icon: ChartColumn },
  { label: 'Toggl AI', icon: Sparkles },
]

export function PhoneApp() {
  const { snap, nowMin, issues } = useScenario()
  const [day, setDay] = useState(3)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [stopOpen, setStopOpen] = useState(false)

  const logged = minutesForDay(snap.entries, day, nowMin, 'logged')
  const planned = minutesForDay(snap.entries, day, nowMin, 'planned')
  const selected = snap.entries.find((e) => e.id === selectedId) ?? null
  const d = WEEK[day]

  return (
    <div className="relative flex h-full flex-col bg-background">
      <StatusBar />
      <SyncToast />
      <ReminderPreview />

      <div className="flex shrink-0 flex-col gap-4 px-6 pb-3 shadow-[0_2px_6px_rgba(44,19,56,0.08)]">
        <div className="flex items-center justify-between pt-2">
          <h2 className="text-[34px] font-bold tracking-tight">Calendar</h2>
          <div className="flex items-center gap-5" aria-hidden="true">
            <CalendarDays className="size-6" />
            <Settings className="size-6" />
          </div>
        </div>
        <div className="flex items-center justify-between text-[16px]">
          <span className="font-semibold">
            {d.long}, Dec {d.date}
          </span>
          <span className="font-semibold tabular-nums">
            <span className={day === 3 && issues.length > 0 ? 'text-warning' : 'text-primary'}>{fmtDur(logged)}</span>{' '}
            / {fmtDur(planned)}
          </span>
        </div>
        <div className="flex justify-between">
          {WEEK.map((w, i) => {
            const isSelected = i === day
            const isToday = i === 4
            const flagged = i === 3 && issues.length > 0
            return (
              <button
                key={w.date}
                type="button"
                onClick={() => setDay(i)}
                aria-pressed={isSelected}
                aria-label={`${w.long}, Dec ${w.date}${flagged ? ', needs review' : ''}`}
                className="flex w-11 flex-col items-center gap-1"
              >
                <span className="text-[13px] font-medium">{w.letter}</span>
                <span
                  className={cn(
                    'flex size-10 items-center justify-center rounded-full text-[19px]',
                    isSelected && 'bg-secondary',
                    (isSelected || isToday) && 'font-semibold text-primary',
                  )}
                >
                  {w.date}
                </span>
                <span className={cn('size-1.5 rounded-full', flagged ? 'bg-warning' : 'bg-transparent')} aria-hidden="true" />
              </button>
            )
          })}
        </div>
      </div>

      <PhoneTimeline day={day} onSelect={setSelectedId} onSelectRunning={() => setStopOpen(true)} />

      <button
        type="button"
        aria-label="Add time entry"
        className="absolute bottom-[164px] right-5 z-10 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
      >
        <Plus className="size-7" aria-hidden="true" />
      </button>

      <RunningCard onStop={() => setStopOpen(true)} />

      <nav aria-label="App" className="flex h-[84px] shrink-0 items-start justify-around border-t bg-background pt-2">
        {TABS.map(({ label, icon: Icon }) => {
          const active = label === 'Calendar'
          return (
            <span
              key={label}
              className={cn('flex flex-col items-center gap-1 text-[11px] font-medium', active ? 'text-primary' : 'text-foreground/60')}
            >
              <Icon className="size-6" aria-hidden="true" />
              {label}
            </span>
          )
        })}
      </nav>

      {selected && <EntrySheet entry={selected} onClose={() => setSelectedId(null)} />}
      {stopOpen && <StopSheet onClose={() => setStopOpen(false)} />}
    </div>
  )
}
