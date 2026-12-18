'use client'

import { Copy, Folder, Pencil, Play, Trash2 } from 'lucide-react'
import { fmtDur, fmtTime } from '@/lib/format'
import { applyOption } from '@/lib/issues'
import type { Entry } from '@/lib/scenario'
import { useScenario } from '@/lib/store'
import { cn } from '@/lib/utils'

function Sheet({ children, onClose, label }: { children: React.ReactNode; onClose: () => void; label: string }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-foreground/25 animate-in fade-in" />
      <div className="relative flex flex-col rounded-t-[24px] bg-background pb-6 shadow-2xl animate-in slide-in-from-bottom-8">
        {children}
        <button type="button" onClick={onClose} className="mt-2 border-t pt-5 text-[18px] font-semibold">
          Close
        </button>
      </div>
    </div>
  )
}

function Action({
  icon: Icon,
  label,
  onClick,
  primary,
}: {
  icon: typeof Trash2
  label: string
  onClick: () => void
  primary?: boolean
}) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-2 text-[14px]">
      <span
        className={cn(
          'flex size-14 items-center justify-center rounded-full',
          primary ? 'bg-primary text-primary-foreground' : 'bg-muted',
        )}
      >
        <Icon className={cn('size-6', primary && 'fill-current')} aria-hidden="true" />
      </span>
      {label}
    </button>
  )
}

export function EntrySheet({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const { snap, commit } = useScenario()

  const remove = () => {
    commit('phone', 'Deleted on iPhone', { ...snap, entries: snap.entries.filter((e) => e.id !== entry.id) })
    onClose()
  }

  return (
    <Sheet label={entry.description} onClose={onClose}>
      <div className="flex flex-col gap-2 px-6 pt-6">
        {entry.kind === 'planned' && (
          <p className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Planned</p>
        )}
        <div className="flex items-start justify-between gap-3">
          <p className="text-[20px] font-semibold leading-snug">{entry.description}</p>
          <p className="shrink-0 pt-1 text-[15px] tabular-nums">
            {fmtTime(entry.start)} – {entry.end !== null ? fmtTime(entry.end) : 'now'}
          </p>
        </div>
        <p className="flex items-center gap-2 text-[17px] text-project">
          <Folder className="size-4 fill-current" aria-hidden="true" />
          {entry.project}
          {entry.end !== null && (
            <span className="ml-auto text-[14px] text-muted-foreground">{fmtDur(entry.end - entry.start)}</span>
          )}
        </p>
      </div>
      <div className="flex justify-around px-4 py-6">
        <Action icon={Trash2} label="Delete" onClick={remove} />
        <Action icon={Pencil} label="Edit" onClick={onClose} />
        <Action icon={Copy} label="Duplicate" onClick={onClose} />
        <Action icon={Play} label="Start timer" onClick={onClose} primary />
      </div>
    </Sheet>
  )
}

export function StopSheet({ onClose }: { onClose: () => void }) {
  const { snap, issues, nowMin, commit } = useScenario()
  const running = snap.entries.find((e) => e.kind === 'logged' && e.end === null)
  const issue = issues.find((i) => i.kind === 'running')
  if (!running) return null
  const suggested = issue?.options.find((o) => o.recommended)

  const stopSuggested = () => {
    if (issue && suggested) commit('phone', 'Timer stopped on iPhone', applyOption(snap, issue, suggested.id))
    onClose()
  }
  const stopNow = () => {
    commit('phone', 'Timer stopped on iPhone', {
      ...snap,
      entries: snap.entries.map((e) => (e.id === running.id ? { ...e, end: Math.floor(nowMin) } : e)),
    })
    onClose()
  }

  return (
    <Sheet label="Stop timer" onClose={onClose}>
      <div className="flex flex-col gap-1 px-6 pt-6">
        <p className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Stop timer</p>
        <p className="text-[20px] font-semibold">{running.description}</p>
        <p className="text-[14px] leading-relaxed text-muted-foreground">
          Started {issue ? 'yesterday' : 'today'} at {fmtTime(running.start)} · running {fmtDur(nowMin - running.start)}
        </p>
      </div>
      <div className="flex flex-col gap-2 px-6 py-5">
        {suggested && (
          <button
            type="button"
            onClick={stopSuggested}
            className="flex flex-col items-start rounded-2xl bg-primary px-4 py-3 text-left text-primary-foreground"
          >
            <span className="text-[16px] font-semibold">{suggested.label}</span>
            <span className="text-[13px] opacity-85">{suggested.detail}</span>
          </button>
        )}
        <button
          type="button"
          onClick={stopNow}
          className="flex flex-col items-start rounded-2xl bg-muted px-4 py-3 text-left"
        >
          <span className="text-[16px] font-semibold">Stop now</span>
          <span className={cn('text-[13px]', issue ? 'text-warning' : 'text-muted-foreground')}>
            Logs {fmtDur(nowMin - running.start)}
          </span>
        </button>
      </div>
    </Sheet>
  )
}
