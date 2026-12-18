export type EntryKind = 'logged' | 'planned'

export interface Entry {
  id: string
  kind: EntryKind
  /** Minutes since Monday, Dec 14 at 00:00 */
  start: number
  /** null while the timer is running */
  end: number | null
  description: string
  project: string
  device?: 'web' | 'phone'
}

export interface Snapshot {
  entries: Entry[]
  dismissed: string[]
}

export const DAY = 1440
export const FIRST_DATE = 14

export const at = (date: number, hour: number, minute = 0) =>
  (date - FIRST_DATE) * DAY + hour * 60 + minute

export const YESTERDAY_INDEX = 3
export const TODAY_INDEX = 4

/** Friday, Dec 18 at 09:12:04 — the moment the freelancer opens Toggl. */
export const NOW_START_SEC = at(18, 9, 12) * 60 + 4

export const PROJECT = {
  name: "Northwind's project",
  rate: 85,
}

export const WEEK = [
  { date: 14, short: 'Mon', long: 'Monday', letter: 'M' },
  { date: 15, short: 'Tue', long: 'Tuesday', letter: 'T' },
  { date: 16, short: 'Wed', long: 'Wednesday', letter: 'W' },
  { date: 17, short: 'Thu', long: 'Thursday', letter: 'T' },
  { date: 18, short: 'Fri', long: 'Friday', letter: 'F' },
  { date: 19, short: 'Sat', long: 'Saturday', letter: 'S' },
  { date: 20, short: 'Sun', long: 'Sunday', letter: 'S' },
]

export function initialSnapshot(): Snapshot {
  return {
    dismissed: [],
    entries: [
      {
        id: 'plan-1',
        kind: 'planned',
        start: at(17, 13),
        end: at(17, 15),
        description: 'Design sprint · part 1',
        project: PROJECT.name,
      },
      {
        id: 'plan-2',
        kind: 'planned',
        start: at(17, 15),
        end: at(17, 17),
        description: 'Design sprint · part 2',
        project: PROJECT.name,
      },
      {
        id: 'log-1',
        kind: 'logged',
        start: at(17, 13),
        end: at(17, 14, 10),
        description: 'Design sprint · part 1',
        project: PROJECT.name,
        device: 'web',
      },
      {
        id: 'log-2',
        kind: 'logged',
        start: at(17, 13, 50),
        end: at(17, 14, 30),
        description: 'Design sprint · part 1',
        project: PROJECT.name,
        device: 'web',
      },
      {
        id: 'run-1',
        kind: 'logged',
        start: at(17, 16, 30),
        end: null,
        description: 'Design sprint · part 1',
        project: PROJECT.name,
        device: 'phone',
      },
    ],
  }
}
