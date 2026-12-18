import { fmtDur, fmtTime } from './format'
import { DAY, PROJECT, TODAY_INDEX, YESTERDAY_INDEX, type Entry, type Snapshot } from './scenario'

export type IssueKind = 'overlap' | 'gap' | 'running'

export interface FixOption {
  id: string
  label: string
  detail: string
  recommended?: boolean
}

export interface Issue {
  id: string
  kind: IssueKind
  start: number
  end: number
  title: string
  body: string
  options: FixOption[]
  entryIds: string[]
}

const quote = (s: string) => `\u201C${s}\u201D`

function plannedEndAfter(entries: Entry[], start: number, dayEnd: number) {
  const ends = entries
    .filter((e) => e.kind === 'planned' && e.end !== null && e.end > start && e.end <= dayEnd)
    .map((e) => e.end as number)
  return ends.length > 0 ? Math.max(...ends) : start + 60
}

export function planNameAt(entries: Entry[], minute: number) {
  const block = entries.find(
    (e) => e.kind === 'planned' && e.start <= minute && (e.end ?? 0) > minute,
  )
  return block ? block.description.split(' · ')[0] : 'Client work'
}

export function gapLogName(entries: Entry[], start: number, end: number) {
  const logged = entries.filter((e) => e.kind === 'logged')
  const neighbor =
    logged.find((e) => e.end === start) ?? logged.find((e) => e.start === end)
  return neighbor ? neighbor.description : planNameAt(entries, start)
}

export function findIssues(snap: Snapshot, nowMin: number): Issue[] {
  const { entries, dismissed } = snap
  const dayStart = YESTERDAY_INDEX * DAY
  const dayEnd = dayStart + DAY
  const issues: Issue[] = []

  const finished = entries
    .filter((e) => e.kind === 'logged' && e.end !== null && e.start >= dayStart && e.start < dayEnd)
    .sort((a, b) => a.start - b.start)

  outer: for (let i = 0; i < finished.length; i++) {
    for (let j = i + 1; j < finished.length; j++) {
      const a = finished[i]
      const b = finished[j]
      const start = Math.max(a.start, b.start)
      const end = Math.min(a.end as number, b.end as number)
      if (end > start) {
        const contained = (b.end as number) <= (a.end as number)
        issues.push({
          id: `overlap:${a.id}:${b.id}`,
          kind: 'overlap',
          start,
          end,
          entryIds: [a.id, b.id],
          title: `Two logs overlap by ${fmtDur(end - start)}`,
          body: `Your ${fmtTime(a.start)} and ${fmtTime(b.start)} logs both cover ${fmtTime(start)}–${fmtTime(end)}, so that time is billed twice.`,
          options: contained
            ? [
                {
                  id: 'remove-b',
                  label: `Remove the ${fmtTime(b.start)} log`,
                  detail: 'It sits entirely inside the other log',
                  recommended: true,
                },
              ]
            : [
                {
                  id: 'trim-b',
                  label: `Start the ${fmtTime(b.start)} log at ${fmtTime(a.end as number)}`,
                  detail: 'Keeps every minute, removes the double count',
                  recommended: true,
                },
                {
                  id: 'trim-a',
                  label: `End the ${fmtTime(a.start)} log at ${fmtTime(b.start)}`,
                  detail: 'Gives the overlap to the later log',
                },
              ],
        })
        break outer
      }
    }
  }

  const planned = entries
    .filter((e) => e.kind === 'planned' && e.start >= dayStart && e.start < dayEnd)
    .map((e) => [e.start, e.end as number] as const)
    .sort((a, b) => a[0] - b[0])
  const covered = entries
    .filter((e) => e.kind === 'logged')
    .map((e) => [e.start, e.end ?? nowMin] as const)
    .sort((a, b) => a[0] - b[0])

  const gaps: [number, number][] = []
  for (const [ps, pe] of planned) {
    let cursor = ps
    for (const [cs, ce] of covered) {
      if (ce <= cursor || cs >= pe) continue
      if (cs > cursor) gaps.push([cursor, Math.min(cs, pe)])
      cursor = Math.max(cursor, ce)
      if (cursor >= pe) break
    }
    if (cursor < pe) gaps.push([cursor, pe])
  }
  const merged: [number, number][] = []
  for (const g of gaps) {
    const last = merged[merged.length - 1]
    if (last && last[1] >= g[0]) last[1] = Math.max(last[1], g[1])
    else merged.push([...g])
  }
  for (const [start, end] of merged) {
    if (end - start < 15) continue
    const id = `gap:${start}-${end}`
    if (dismissed.includes(id)) continue
    const name = gapLogName(entries, start, end)
    issues.push({
      id,
      kind: 'gap',
      start,
      end,
      entryIds: [],
      title: `${fmtDur(end - start)} of your plan has no log`,
      body: `Nothing was logged ${fmtTime(start)}–${fmtTime(end)}, but you planned ${quote(name)} for ${PROJECT.name}.`,
      options: [
        {
          id: 'fill',
          label: `Log it as ${quote(name)}`,
          detail: `${fmtTime(start)}–${fmtTime(end)}, copied from your plan`,
          recommended: true,
        },
        {
          id: 'skip',
          label: 'Leave it untracked',
          detail: "You didn't work then — it won't be billed",
        },
      ],
    })
  }

  for (const e of entries) {
    if (e.kind !== 'logged' || e.start >= TODAY_INDEX * DAY) continue
    const startDayEnd = (Math.floor(e.start / DAY) + 1) * DAY
    const stillRunning = e.end === null
    if (!stillRunning && (e.end as number) <= startDayEnd) continue
    const stopAt = plannedEndAfter(entries, e.start, startDayEnd)
    const ranFor = (e.end ?? nowMin) - e.start
    issues.push({
      id: `running:${e.id}`,
      kind: 'running',
      start: e.start,
      end: dayEnd,
      entryIds: [e.id],
      title: stillRunning ? 'A timer has been running since yesterday' : 'A timer ran overnight',
      body: stillRunning
        ? `${quote(e.description)} started on your phone at ${fmtTime(e.start)} and has been running for ${fmtDur(ranFor)}.`
        : `${quote(e.description)} started on your phone at ${fmtTime(e.start)} and was only stopped this morning — ${fmtDur(ranFor)} logged.`,
      options: [
        {
          id: 'stop-plan',
          label: `Stop it at ${fmtTime(stopAt)} yesterday`,
          detail: 'When your planned block ended',
          recommended: true,
        },
        {
          id: 'discard',
          label: 'Discard this timer',
          detail: "The call didn't happen",
        },
      ],
    })
  }

  return issues
}

let fillCounter = 0

export function applyOption(snap: Snapshot, issue: Issue, optionId: string): Snapshot {
  const entries = snap.entries
  switch (`${issue.kind}:${optionId}`) {
    case 'overlap:trim-b': {
      const [aId, bId] = issue.entryIds
      const a = entries.find((e) => e.id === aId)
      return {
        ...snap,
        entries: entries.map((e) => (e.id === bId && a ? { ...e, start: a.end as number } : e)),
      }
    }
    case 'overlap:trim-a': {
      const [aId, bId] = issue.entryIds
      const b = entries.find((e) => e.id === bId)
      return {
        ...snap,
        entries: entries.map((e) => (e.id === aId && b ? { ...e, end: b.start } : e)),
      }
    }
    case 'overlap:remove-b':
      return { ...snap, entries: entries.filter((e) => e.id !== issue.entryIds[1]) }
    case 'gap:fill':
      fillCounter += 1
      return {
        ...snap,
        entries: [
          ...entries,
          {
            id: `fill-${Date.now()}-${fillCounter}`,
            kind: 'logged',
            start: issue.start,
            end: issue.end,
            description: gapLogName(entries, issue.start, issue.end),
            project: PROJECT.name,
            device: 'web',
          },
        ],
      }
    case 'gap:skip':
      return { ...snap, dismissed: [...snap.dismissed, issue.id] }
    case 'running:stop-plan': {
      const id = issue.entryIds[0]
      const entry = entries.find((e) => e.id === id)
      if (!entry) return snap
      const stopAt = plannedEndAfter(entries, entry.start, (Math.floor(entry.start / DAY) + 1) * DAY)
      return { ...snap, entries: entries.map((e) => (e.id === id ? { ...e, end: stopAt } : e)) }
    }
    case 'running:discard':
      return { ...snap, entries: entries.filter((e) => e.id !== issue.entryIds[0]) }
    default:
      return snap
  }
}

export type Choices = Partial<Record<IssueKind, string>>

export function chosenOption(issue: Issue, choices: Choices) {
  const picked = choices[issue.kind]
  if (picked && issue.options.some((o) => o.id === picked)) return picked
  return (issue.options.find((o) => o.recommended) ?? issue.options[0]).id
}

const ORDER: IssueKind[] = ['running', 'overlap', 'gap']

export function applyAll(snap: Snapshot, nowMin: number, choices: Choices): Snapshot {
  let current = snap
  for (let i = 0; i < 8; i++) {
    const issues = findIssues(current, nowMin).sort(
      (a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind),
    )
    if (issues.length === 0) break
    const issue = issues[0]
    current = applyOption(current, issue, chosenOption(issue, choices))
  }
  return current
}
