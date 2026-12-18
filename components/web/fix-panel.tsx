'use client'

import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronRight,
  CircleCheck,
  Layers,
  Pencil,
  Smartphone,
  Sparkles,
  Timer,
  TimerOff,
  Undo2,
  X,
} from 'lucide-react'
import { fmtDur, fmtMoney } from '@/lib/format'
import {
  applyAll,
  applyOption,
  chosenOption,
  gapLogName,
  type Choices,
  type Issue,
  type IssueKind,
} from '@/lib/issues'
import { ManualFix } from './manual-fix'
import { AiFix } from './ai-fix'
import { minutesForDay } from '@/lib/layout'
import { PROJECT, YESTERDAY_INDEX } from '@/lib/scenario'
import { useScenario } from '@/lib/store'
import { cn } from '@/lib/utils'

const ICONS: Record<IssueKind, typeof Layers> = {
  overlap: Layers,
  gap: TimerOff,
  running: Timer,
}

const KIND_ORDER: IssueKind[] = ['overlap', 'gap', 'running']

function IssueCard({
  issue,
  active,
  selected,
  onSelect,
  onApply,
  onManual,
}: {
  issue: Issue
  active: boolean
  selected: string
  onSelect: (id: string) => void
  onApply: () => void
  onManual: () => void
}) {
  const Icon = ICONS[issue.kind]
  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-card p-4 transition-shadow animate-in fade-in slide-in-from-right-2',
        active && 'shadow-sm',
      )}
    >
      <header className="flex gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-[14px] font-semibold leading-snug">{issue.title}</h3>
          <p className="text-pretty text-[13px] leading-relaxed text-muted-foreground">{issue.body}</p>
        </div>
      </header>
      <div role="radiogroup" aria-label={`How to fix: ${issue.title}`} className="flex flex-col gap-1.5">
        {issue.options.map((option) => {
          const checked = option.id === selected
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => onSelect(option.id)}
              className={cn(
                'flex items-start gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors hover:border-primary/50',
                checked ? 'border-primary bg-secondary/60' : 'bg-background',
              )}
            >
              <span
                className={cn(
                  'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2',
                  checked ? 'border-primary' : 'border-muted-foreground/40',
                )}
                aria-hidden="true"
              >
                {checked && <span className="size-1.5 rounded-full bg-primary" />}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="flex items-center gap-2 text-[13px] font-medium leading-snug">
                  {option.label}
                  {option.recommended && (
                    <span className="rounded bg-secondary px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-primary">
                      Suggested
                    </span>
                  )}
                </span>
                <span className="text-[12px] leading-relaxed text-muted-foreground">{option.detail}</span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onManual}
          className="flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium text-foreground/80 transition-colors hover:border-primary/50 hover:text-primary"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          Fix manually
        </button>
        <button
          type="button"
          onClick={onApply}
          className="flex h-8 items-center rounded-lg bg-primary px-3 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Apply this fix
        </button>
      </div>
    </article>
  )
}

function FixedCard({ issue, note }: { issue: Issue; note: string }) {
  const Icon = ICONS[issue.kind]
  return (
    <article className="flex items-center gap-3 rounded-xl border bg-card p-4 animate-in fade-in">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="truncate text-[14px] font-semibold leading-snug text-foreground/70">{issue.title}</h3>
        <p className="truncate text-[12px] text-muted-foreground">{note}</p>
      </div>
      <span
        role="status"
        className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-secondary px-3 text-[13px] font-semibold text-primary"
      >
        <Check className="size-3.5" aria-hidden="true" />
        Fixed
      </span>
    </article>
  )
}

function Resolved() {
  const { snap, nowMin, undo, canUndo, remindersOn, setRemindersOn } = useScenario()
  const logged = minutesForDay(snap.entries, YESTERDAY_INDEX, nowMin, 'logged')
  const planned = minutesForDay(snap.entries, YESTERDAY_INDEX, nowMin, 'planned')
  const diff = logged - planned
  const matches = Math.abs(diff) < 1

  return (
    <div className="flex flex-col gap-5 p-5 animate-in fade-in">
      <div className="flex flex-col items-start gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
          <CircleCheck className="size-6" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-balance text-[20px] font-semibold leading-tight">Thursday is ready to bill</h2>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            {matches
              ? 'Every minute is counted once, and the day matches your plan.'
              : `Every minute is counted once. You logged ${fmtDur(Math.abs(diff))} ${diff < 0 ? 'less' : 'more'} than planned.`}
          </p>
        </div>
      </div>

      <dl className="flex flex-col divide-y rounded-xl border text-[14px]">
        <div className="flex items-center justify-between px-4 py-2.5">
          <dt className="text-muted-foreground">Logged</dt>
          <dd className="font-semibold tabular-nums text-project">{fmtDur(logged)}</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-2.5">
          <dt className="text-muted-foreground">Planned</dt>
          <dd className="font-medium tabular-nums">{fmtDur(planned)}</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-2.5">
          <dt className="text-muted-foreground">
            Billable · {PROJECT.name} · ${PROJECT.rate}/h
          </dt>
          <dd className="font-semibold tabular-nums">{fmtMoney((logged / 60) * PROJECT.rate)}</dd>
        </div>
      </dl>

      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-[13px] text-foreground/80">
          <Smartphone className="size-4 text-primary" aria-hidden="true" />
          Same record on your iPhone
          <Check className="size-4 text-primary" aria-hidden="true" />
        </p>
        {canUndo && (
          <button
            type="button"
            onClick={() => undo('web')}
            className="flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-primary"
          >
            <Undo2 className="size-3.5" aria-hidden="true" />
            Undo
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-xl bg-muted p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Keep tomorrow clean</p>
        <div className="flex items-start gap-3">
          <div className="flex flex-1 flex-col gap-1">
            <p id="nudge-label" className="text-[14px] font-medium leading-snug">
              Nudge me when a plan ends and a timer is still running
            </p>
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              {"Sent to your phone and desktop. Stop the timer at the plan's end time, right from the notification. You can turn this off anytime in Admin settings."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={remindersOn}
            aria-labelledby="nudge-label"
            onClick={() => setRemindersOn(!remindersOn)}
            className={cn(
              'relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition-colors',
              remindersOn ? 'bg-primary' : 'bg-muted-foreground/30',
            )}
          >
            <span
              className={cn(
                'absolute left-0.5 top-0.5 size-5 rounded-full bg-background shadow transition-transform',
                remindersOn ? 'translate-x-4' : 'translate-x-0',
              )}
            />
          </button>
        </div>
      </div>
    </div>
  )
}

export function FixPanel({ activeKind, onClose }: { activeKind: IssueKind | null; onClose: () => void }) {
  const { snap, issues, nowMin, commit, resetKey } = useScenario()
  const [choices, setChoices] = useState<Choices>({})
  const [fixedState, setFixedState] = useState<{ key: number; items: { issue: Issue; note: string }[] }>({
    key: resetKey,
    items: [],
  })
  const [manual, setManual] = useState<Issue | null>(null)
  const [aiOpen, setAiOpen] = useState(false)

  const openKinds = new Set(issues.map((i) => i.kind))
  const fixed = (fixedState.key === resetKey ? fixedState.items : []).filter((f) => !openKinds.has(f.issue.kind))
  const markFixed = (issue: Issue, note: string) =>
    setFixedState((s) => ({
      key: resetKey,
      items: [...(s.key === resetKey ? s.items : []).filter((f) => f.issue.kind !== issue.kind), { issue, note }],
    }))
  const cards = [
    ...issues.map((issue) => ({ type: 'open' as const, issue })),
    ...fixed.map((f) => ({ type: 'fixed' as const, ...f })),
  ].sort((a, b) => KIND_ORDER.indexOf(a.issue.kind) - KIND_ORDER.indexOf(b.issue.kind))

  const preview = useMemo(() => applyAll(snap, nowMin, choices), [snap, nowMin, choices])
  const before = minutesForDay(snap.entries, YESTERDAY_INDEX, nowMin, 'logged')
  const after = minutesForDay(preview.entries, YESTERDAY_INDEX, nowMin, 'logged')
  const planned = minutesForDay(snap.entries, YESTERDAY_INDEX, nowMin, 'planned')

  return (
    <aside aria-label="Review yesterday" className="relative flex w-[372px] shrink-0 flex-col border-l bg-background">
      {manual && (
        <ManualFix
          key={manual.id}
          issue={manual}
          planName={gapLogName(snap.entries, manual.start, manual.end)}
          onCancel={() => setManual(null)}
          onSaved={() => {
            markFixed(manual, 'Edited manually')
            setManual(null)
          }}
        />
      )}
      {aiOpen && <AiFix onBack={() => setAiOpen(false)} onApplied={() => setAiOpen(false)} />}
      <div className="flex items-start justify-between gap-3 border-b px-5 py-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Review yesterday</p>
          <h2 className="text-[18px] font-semibold">Thursday, Dec 17</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close review panel"
          className="flex size-8 items-center justify-center rounded-full hover:bg-secondary hover:text-primary"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      {issues.length === 0 ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Resolved />
        </div>
      ) : (
        <>
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-muted/60 p-4">
            <p className="text-pretty px-1 text-[13px] leading-relaxed text-foreground/80">
              {issues.length === 1 ? '1 thing looks off' : `${issues.length} things look off`} before you can bill
              this day. We picked the likely fix — change it if we guessed wrong.
            </p>
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="group flex items-center gap-2 rounded-lg px-1.5 py-1 text-left text-[13px] font-medium text-primary transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
              Or tell Toggl AI what happened
              <ChevronRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
            {cards.map((card) =>
              card.type === 'fixed' ? (
                <FixedCard key={`fixed-${card.issue.kind}`} issue={card.issue} note={card.note} />
              ) : (
                <IssueCard
                  key={card.issue.id}
                  issue={card.issue}
                  active={card.issue.kind === activeKind}
                  selected={chosenOption(card.issue, choices)}
                  onSelect={(id) => setChoices((c) => ({ ...c, [card.issue.kind]: id }))}
                  onManual={() => setManual(card.issue)}
                  onApply={() => {
                    const optionId = chosenOption(card.issue, choices)
                    const label = card.issue.options.find((o) => o.id === optionId)?.label ?? ''
                    commit('web', 'Thursday updated on the web', applyOption(snap, card.issue, optionId))
                    markFixed(card.issue, label)
                  }}
                />
              ),
            )}
          </div>
          <div className="flex flex-col gap-3 border-t px-5 py-4">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-muted-foreground">Thursday</span>
              <span className="flex items-center gap-2 tabular-nums">
                <span className="text-warning line-through">{fmtDur(before)}</span>
                <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span className="font-semibold text-project">{fmtDur(after)}</span>
                <span className="text-muted-foreground">/ {fmtDur(planned)} planned</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => commit('web', 'Thursday fixed on the web', preview)}
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-[15px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Check className="size-4" aria-hidden="true" />
              {issues.length === 1 ? 'Apply fix' : `Apply all ${issues.length} fixes`}
            </button>
          </div>
        </>
      )}
    </aside>
  )
}
