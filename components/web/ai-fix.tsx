'use client'

import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowUp, CircleCheck, Sparkles, TriangleAlert } from 'lucide-react'
import { fmtDur, fmtTime } from '@/lib/format'
import { findIssues } from '@/lib/issues'
import { at, DAY, PROJECT, YESTERDAY_INDEX, type Entry, type Snapshot } from '@/lib/scenario'
import { useScenario } from '@/lib/store'
import { cn } from '@/lib/utils'

const SUGGESTION = 'I worked on Design sprint part 1 from 13 to 15 and on part 2 from 15 to 17'

const PLAN_NAMES = ['Design sprint · part 1', 'Design sprint · part 2']

function parseClock(raw: string): number | null {
  const m = raw.trim().toLowerCase().match(/^(\d{1,2})(?:[:.h](\d{2}))?\s*(am|pm)?$/)
  if (!m) return null
  let hour = Number(m[1])
  const minute = m[2] ? Number(m[2]) : 0
  if (m[3] === 'pm' && hour < 12) hour += 12
  if (m[3] === 'am' && hour === 12) hour = 0
  if (!m[3] && hour >= 1 && hour <= 7) hour += 12
  if (hour > 23 || minute > 59) return null
  return hour * 60 + minute
}

/** Reads sentences like "part 1 from 13 to 15 and part 2 from 3pm to 5pm" into Thursday time logs. */
function readDay(text: string): Entry[] {
  const dayStart = at(17, 0)
  const range = /(?:(?:part|sprint)\s*(\d))?[^\d]*?from\s+(\d{1,2}(?:[:.h]\d{2})?\s*(?:am|pm)?)\s*(?:to|until|till|-|–)\s*(\d{1,2}(?:[:.h]\d{2})?\s*(?:am|pm)?)/gi
  const entries: Entry[] = []
  let lastPart = 0
  for (const match of text.matchAll(range)) {
    const start = parseClock(match[2])
    const end = parseClock(match[3])
    if (start === null || end === null || end <= start) continue
    const part = match[1] ? Number(match[1]) - 1 : lastPart
    lastPart = Math.min(Math.max(part, 0), PLAN_NAMES.length - 1)
    entries.push({
      id: `ai-${entries.length}-${start}`,
      kind: 'logged',
      start: dayStart + start,
      end: dayStart + end,
      description: PLAN_NAMES[lastPart],
      project: PROJECT.name,
      device: 'web',
    })
  }
  return entries.sort((a, b) => a.start - b.start)
}

type Phase = { step: 'ask' } | { step: 'thinking' } | { step: 'proposal'; prompt: string; entries: Entry[] }

export function AiFix({ onBack, onApplied }: { onBack: () => void; onApplied: () => void }) {
  const { snap, nowMin, commit } = useScenario()
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<Phase>({ step: 'ask' })

  const isThursdayLog = (e: Entry) => e.kind === 'logged' && Math.floor(e.start / DAY) === YESTERDAY_INDEX
  const replaced = snap.entries.filter(isThursdayLog).length

  const draft = useMemo<Snapshot | null>(() => {
    if (phase.step !== 'proposal' || phase.entries.length === 0) return null
    return { ...snap, entries: [...snap.entries.filter((e) => !isThursdayLog(e)), ...phase.entries] }
  }, [phase, snap])

  const remaining = useMemo(() => (draft ? findIssues(draft, nowMin) : []), [draft, nowMin])
  const total = phase.step === 'proposal' ? phase.entries.reduce((sum, e) => sum + ((e.end ?? 0) - e.start), 0) : 0

  const send = () => {
    const prompt = text.trim()
    if (!prompt) return
    setPhase({ step: 'thinking' })
    setTimeout(() => setPhase({ step: 'proposal', prompt, entries: readDay(prompt) }), 900)
  }

  const apply = () => {
    if (!draft) return
    commit('web', 'Thursday fixed with Toggl AI', draft)
    onApplied()
  }

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-background animate-in fade-in slide-in-from-right-2">
      <div className="flex items-center gap-2 border-b px-3 py-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to review"
          className="flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="size-3" aria-hidden="true" />
            Toggl AI
          </p>
          <h2 className="truncate text-[16px] font-semibold">Tell me what happened Thursday</h2>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-muted/60 p-4" aria-live="polite">
        <p className="text-pretty px-1 text-[13px] leading-relaxed text-foreground/80">
          Describe your day in your own words: which task, from what time to what time. I&apos;ll rebuild
          Thursday&apos;s logs and you confirm before anything changes.
        </p>

        {phase.step === 'ask' && (
          <button
            type="button"
            onClick={() => setText(SUGGESTION)}
            className="flex flex-col items-start gap-1 rounded-xl border border-dashed bg-card p-3 text-left transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Try</span>
            <span className="text-[13px] leading-relaxed">{`“${SUGGESTION}”`}</span>
          </button>
        )}

        {phase.step !== 'ask' && (
          <p className="ml-8 self-end rounded-xl rounded-br-sm bg-primary px-3 py-2 text-[13px] leading-relaxed text-primary-foreground">
            {phase.step === 'proposal' ? phase.prompt : text}
          </p>
        )}

        {phase.step === 'thinking' && (
          <p className="flex items-center gap-2 px-1 text-[13px] text-muted-foreground">
            <Sparkles className="size-3.5 animate-pulse text-primary" aria-hidden="true" />
            Reading your day…
          </p>
        )}

        {phase.step === 'proposal' && phase.entries.length === 0 && (
          <div className="flex flex-col gap-1 rounded-xl border bg-card p-3 text-[13px] leading-relaxed">
            <p className="font-medium">I couldn&apos;t find any times in that.</p>
            <p className="text-muted-foreground">Try something like “part 1 from 1 PM to 3 PM”.</p>
          </div>
        )}

        {phase.step === 'proposal' && phase.entries.length > 0 && (
          <div className="flex flex-col gap-3 rounded-xl border bg-card p-3 animate-in fade-in">
            <p className="text-[13px] leading-relaxed">
              {`Here's Thursday as you described it. This replaces your ${replaced} current logs.`}
            </p>
            <ul className="flex flex-col divide-y rounded-lg border">
              {phase.entries.map((e) => (
                <li key={e.id} className="flex items-center gap-3 px-3 py-2">
                  <span className="h-8 w-1 shrink-0 rounded-full bg-project" aria-hidden="true" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[13px] font-medium">{e.description}</span>
                    <span className="text-[12px] tabular-nums text-muted-foreground">
                      {fmtTime(e.start)} – {fmtTime(e.end ?? e.start)}
                    </span>
                  </div>
                  <span className="text-[13px] font-medium tabular-nums">{fmtDur((e.end ?? e.start) - e.start)}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-muted-foreground">Total</span>
              <span className="font-semibold tabular-nums text-project">{fmtDur(total)}</span>
            </div>
            <p
              className={cn(
                'flex items-center gap-1.5 text-[13px] font-medium',
                remaining.length > 0 ? 'text-warning' : 'text-primary',
              )}
            >
              {remaining.length > 0 ? (
                <>
                  <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
                  Still off: {remaining[0].title.toLowerCase()}
                </>
              ) : (
                <>
                  <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
                  Fixes all issues — nothing double counted
                </>
              )}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t px-5 py-4">
        {phase.step === 'proposal' && phase.entries.length > 0 ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setText(phase.prompt)
                setPhase({ step: 'ask' })
              }}
              className="h-10 flex-1 rounded-lg border text-[14px] font-medium transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Edit message
            </button>
            <button
              type="button"
              onClick={apply}
              className="h-10 flex-1 rounded-lg bg-primary text-[14px] font-semibold text-primary-foreground hover:opacity-90"
            >
              Apply
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (phase.step === 'proposal') setPhase({ step: 'ask' })
              send()
            }}
            className="flex items-end gap-2 rounded-xl border bg-card p-2 focus-within:ring-2 focus-within:ring-primary/40"
          >
            <label htmlFor="ai-day" className="sr-only">
              Describe what you worked on Thursday
            </label>
            <textarea
              id="ai-day"
              rows={2}
              value={text}
              disabled={phase.step === 'thinking'}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229) return
                e.preventDefault()
                e.currentTarget.form?.requestSubmit()
              }}
              placeholder="e.g. Part 1 from 1 PM to 3 PM, part 2 from 3 to 5"
              className="min-h-10 flex-1 resize-none bg-transparent px-1 text-[13px] leading-relaxed outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              disabled={!text.trim() || phase.step === 'thinking'}
              aria-label="Send to Toggl AI"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
