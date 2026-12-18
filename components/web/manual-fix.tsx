'use client'

import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CircleCheck, Clock3, Folder, Pencil, SquareSplitVertical, Trash2, TriangleAlert } from 'lucide-react'
import { fmtDur } from '@/lib/format'
import { findIssues, type Issue } from '@/lib/issues'
import { DAY, PROJECT, WEEK, type Entry, type Snapshot } from '@/lib/scenario'
import { useScenario } from '@/lib/store'
import { cn } from '@/lib/utils'

const pad = (n: number) => String(n).padStart(2, '0')

function toInput(offset: number) {
  const mod = ((Math.round(offset) % DAY) + DAY) % DAY
  return `${pad(Math.floor(mod / 60))}:${pad(mod % 60)}`
}

function fromInput(value: string) {
  const [h, m] = value.split(':').map(Number)
  return h * 60 + m
}

function dayLabel(abs: number) {
  const d = WEEK[Math.floor(abs / DAY)]
  return d ? `${d.short}, Dec ${d.date}` : ''
}

let splitCounter = 0

function TimeField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="group relative flex items-center gap-1 rounded-md px-1 py-0.5 hover:bg-background focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/40">
      <span className="sr-only">{label}</span>
      <input
        type="time"
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="w-[84px] bg-transparent text-[13px] tabular-nums outline-none [&::-webkit-calendar-picker-indicator]:hidden"
      />
      <Pencil className="size-3 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
    </label>
  )
}

function EntryRow({
  entry,
  isNew,
  nowMin,
  onChange,
  onSplit,
  onDelete,
}: {
  entry: Entry
  isNew: boolean
  nowMin: number
  onChange: (next: Entry) => void
  onSplit: () => void
  onDelete: () => void
}) {
  const dayStart = Math.floor(entry.start / DAY) * DAY
  const end = entry.end ?? nowMin
  const crossesDay = end - dayStart >= DAY

  const setStart = (v: string) => {
    const start = dayStart + fromInput(v)
    onChange({ ...entry, start, end: entry.end !== null && entry.end <= start ? start + 15 : entry.end })
  }
  const setEnd = (v: string) => {
    let next = dayStart + fromInput(v)
    if (next <= entry.start) next += DAY
    onChange({ ...entry, end: next })
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border bg-card p-3">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {isNew ? 'New time log' : entry.end === null ? 'Running' : 'Logged'}
        </p>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onSplit}
            aria-label="Split this log in half"
            title="Split"
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-primary"
          >
            <SquareSplitVertical className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete this log"
            title="Delete"
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
      <p className="truncate text-[14px] font-medium">{entry.description}</p>
      <span className="flex w-fit items-center gap-1.5 rounded-md bg-project-soft px-2 py-1 text-[12px] font-medium text-project">
        <Folder className="size-3.5" aria-hidden="true" />
        {PROJECT.name}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-md bg-muted px-2 py-1 text-[12px]">{dayLabel(entry.start)}</span>
        <span className="flex items-center gap-0.5 rounded-md bg-muted px-1 py-0.5">
          <TimeField label="Start time" value={toInput(entry.start - dayStart)} onChange={setStart} />
          <ArrowRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
          <TimeField label="End time" value={toInput(end - dayStart)} onChange={setEnd} />
          {crossesDay && (
            <span className="pr-1 text-[11px] font-semibold text-warning">+1 day</span>
          )}
        </span>
        <span className="flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-[12px] tabular-nums">
          <Clock3 className="size-3.5 text-foreground/70" aria-hidden="true" />
          {fmtDur(end - entry.start)}
        </span>
      </div>
    </div>
  )
}

function initialRows(issue: Issue, snap: Snapshot, planName: string): { rows: Entry[]; newIds: string[] } {
  if (issue.kind === 'gap') {
    const id = `manual-${Date.now()}`
    return {
      rows: [
        {
          id,
          kind: 'logged',
          start: issue.start,
          end: issue.end,
          description: planName,
          project: PROJECT.name,
          device: 'web',
        },
      ],
      newIds: [id],
    }
  }
  return { rows: snap.entries.filter((e) => issue.entryIds.includes(e.id)), newIds: [] }
}

export function ManualFix({
  issue,
  planName,
  onCancel,
  onSaved,
}: {
  issue: Issue
  planName: string
  onCancel: () => void
  onSaved: () => void
}) {
  const { snap, nowMin, commit } = useScenario()
  const [{ rows: initial, newIds: initialNew }] = useState(() => initialRows(issue, snap, planName))
  const [rows, setRows] = useState<Entry[]>(initial)
  const [newIds, setNewIds] = useState<string[]>(initialNew)

  const draft = useMemo<Snapshot>(() => {
    const originalIds = new Set(issue.entryIds)
    return { ...snap, entries: [...snap.entries.filter((e) => !originalIds.has(e.id)), ...rows] }
  }, [snap, rows, issue.entryIds])

  const stillOff = useMemo(
    () => findIssues(draft, nowMin).filter((i) => i.kind === issue.kind),
    [draft, nowMin, issue.kind],
  )

  const update = (id: string, next: Entry) => setRows((r) => r.map((e) => (e.id === id ? next : e)))
  const remove = (id: string) => setRows((r) => r.filter((e) => e.id !== id))
  const split = (entry: Entry) => {
    const end = entry.end ?? nowMin
    const mid = Math.round((entry.start + end) / 2)
    splitCounter += 1
    const id = `split-${Date.now()}-${splitCounter}`
    setRows((r) =>
      r.flatMap((e) => (e.id === entry.id ? [{ ...e, end: mid }, { ...e, id, start: mid, end: entry.end }] : [e])),
    )
    setNewIds((n) => [...n, id])
  }

  const save = () => {
    commit('web', 'Thursday edited on the web', draft)
    onSaved()
  }

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-background animate-in fade-in slide-in-from-right-2">
      <div className="flex items-center gap-2 border-b px-3 py-4">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Back to review"
          className="flex size-8 shrink-0 items-center justify-center rounded-full hover:text-accent focus-visible:text-accent"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Fix manually</p>
          <h2 className="truncate text-[16px] font-semibold">{issue.title}</h2>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-muted/60 p-4">
        <p className="flex items-center gap-1.5 px-1 text-[12px] text-muted-foreground">
          <Pencil className="size-3" aria-hidden="true" />
          Click any time to edit it.
        </p>
        {rows.map((entry) => (
          <EntryRow
            key={entry.id}
            entry={entry}
            isNew={newIds.includes(entry.id)}
            nowMin={nowMin}
            onChange={(next) => update(entry.id, next)}
            onSplit={() => split(entry)}
            onDelete={() => remove(entry.id)}
          />
        ))}
        {rows.length === 0 && (
          <p className="rounded-xl border border-dashed bg-card p-4 text-center text-[13px] text-muted-foreground">
            {issue.kind === 'gap' ? 'This time will stay untracked.' : 'These logs will be deleted.'}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t px-5 py-4">
        <p
          className={cn(
            'flex items-center gap-1.5 text-[13px] font-medium',
            stillOff.length > 0 ? 'text-warning' : 'text-primary',
          )}
          aria-live="polite"
        >
          {stillOff.length > 0 ? (
            <>
              <TriangleAlert className="size-4" aria-hidden="true" />
              {stillOff[0].title}
            </>
          ) : (
            <>
              <CircleCheck className="size-4" aria-hidden="true" />
              Looks right — nothing double counted
            </>
          )}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 flex-1 rounded-lg border text-[14px] font-medium hover:border-primary/50 hover:text-primary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            className="h-10 flex-1 rounded-lg bg-primary text-[14px] font-semibold text-primary-foreground hover:opacity-90"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
