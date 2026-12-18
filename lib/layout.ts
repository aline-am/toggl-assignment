import { DAY, type Entry, type EntryKind } from './scenario'

export interface Segment {
  entry: Entry
  start: number
  end: number
  lane: number
  lanes: number
  running: boolean
}

export function segmentsForDay(
  entries: Entry[],
  dayIndex: number,
  nowMin: number,
  kind: EntryKind,
): Segment[] {
  const dayStart = dayIndex * DAY
  const dayEnd = dayStart + DAY

  const segments: Segment[] = entries
    .filter((e) => e.kind === kind)
    .map((e) => ({
      entry: e,
      start: Math.max(e.start, dayStart),
      end: Math.min(e.end ?? nowMin, dayEnd),
      lane: 0,
      lanes: 1,
      running: e.end === null,
    }))
    .filter((s) => s.end > s.start)
    .sort((a, b) => a.start - b.start || b.end - a.end)

  let cluster: Segment[] = []
  let clusterEnd = -Infinity
  let laneEnds: number[] = []

  const flush = () => {
    const lanes = Math.max(1, ...cluster.map((c) => c.lane + 1))
    for (const c of cluster) c.lanes = lanes
    cluster = []
    laneEnds = []
    clusterEnd = -Infinity
  }

  for (const s of segments) {
    if (cluster.length > 0 && s.start >= clusterEnd) flush()
    let lane = laneEnds.findIndex((end) => end <= s.start)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(s.end)
    } else {
      laneEnds[lane] = s.end
    }
    s.lane = lane
    cluster.push(s)
    clusterEnd = Math.max(clusterEnd, s.end)
  }
  if (cluster.length > 0) flush()

  return segments
}

export function minutesForDay(
  entries: Entry[],
  dayIndex: number,
  nowMin: number,
  kind: EntryKind,
) {
  return segmentsForDay(entries, dayIndex, nowMin, kind).reduce(
    (sum, s) => sum + (s.end - s.start),
    0,
  )
}

export function minutesForWeek(entries: Entry[], nowMin: number, kind: EntryKind) {
  return entries
    .filter((e) => e.kind === kind)
    .reduce((sum, e) => sum + Math.max(0, (e.end ?? nowMin) - e.start), 0)
}
