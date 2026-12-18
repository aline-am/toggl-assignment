'use client'

import { useState } from 'react'
import type { IssueKind } from '@/lib/issues'
import { FixPanel } from './fix-panel'
import { WebSidebar } from './web-sidebar'
import { SummaryBar, Toolbar, WebTopbar } from './web-topbar'
import { WeekCalendar } from './week-calendar'

export function WebApp() {
  const [panelOpen, setPanelOpen] = useState(true)
  const [activeKind, setActiveKind] = useState<IssueKind | null>(null)

  const focusIssue = (kind: IssueKind) => {
    setPanelOpen(true)
    setActiveKind(kind)
  }

  return (
    <div className="flex h-full w-full bg-background text-foreground">
      <WebSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <WebTopbar onStopRequest={() => focusIssue('running')} />
        <Toolbar panelOpen={panelOpen} onTogglePanel={() => setPanelOpen((o) => !o)} />
        <SummaryBar panelOpen={panelOpen} onReview={() => setPanelOpen(true)} />
        <div className="flex min-h-0 flex-1">
          <WeekCalendar onIssueClick={focusIssue} />
          {panelOpen && <FixPanel activeKind={activeKind} onClose={() => setPanelOpen(false)} />}
        </div>
      </div>
    </div>
  )
}
