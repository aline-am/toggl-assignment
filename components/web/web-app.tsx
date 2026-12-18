'use client'

import { useState } from 'react'
import type { IssueKind } from '@/lib/issues'
import { useScenario } from '@/lib/store'
import { FixPanel } from './fix-panel'
import { WebSidebar } from './web-sidebar'
import { SummaryBar, Toolbar, WebTopbar } from './web-topbar'
import { WeekCalendar } from './week-calendar'

export function WebApp() {
  const { snap } = useScenario()
  const timerRunning = snap.entries.some((e) => e.kind === 'logged' && e.end === null)

  const [reviewUnlocked, setReviewUnlocked] = useState(false)
  const [panelOpen, setPanelOpen] = useState(false)
  const [activeKind, setActiveKind] = useState<IssueKind | null>(null)

  // Sync with the shared timer: stopping it anywhere (e.g. on the phone) reveals the review,
  // and a scenario reset that brings the timer back hides it again.
  const [prevRunning, setPrevRunning] = useState(timerRunning)
  if (prevRunning !== timerRunning) {
    setPrevRunning(timerRunning)
    if (!timerRunning) {
      setReviewUnlocked(true)
      setPanelOpen(true)
    } else {
      setReviewUnlocked(false)
      setPanelOpen(false)
      setActiveKind(null)
    }
  }

  const focusIssue = (kind: IssueKind) => {
    if (!reviewUnlocked) return
    setPanelOpen(true)
    setActiveKind(kind)
  }

  const handleStop = () => {
    setReviewUnlocked(true)
    setPanelOpen(true)
    setActiveKind('running')
  }

  return (
    <div className="flex h-full w-full bg-background text-foreground">
      <WebSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <WebTopbar onStopRequest={handleStop} />
        <Toolbar
          panelOpen={panelOpen}
          panelAvailable={reviewUnlocked}
          onTogglePanel={() => setPanelOpen((o) => !o)}
        />
        <SummaryBar panelOpen={panelOpen || !reviewUnlocked} onReview={() => setPanelOpen(true)} />
        <div className="flex min-h-0 flex-1">
          <WeekCalendar onIssueClick={focusIssue} />
          {reviewUnlocked && panelOpen && <FixPanel activeKind={activeKind} onClose={() => setPanelOpen(false)} />}
        </div>
      </div>
    </div>
  )
}
