'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { findIssues, type Issue } from './issues'
import { initialSnapshot, NOW_START_SEC, type Snapshot } from './scenario'

export type Device = 'web' | 'phone'

export interface SyncEvent {
  id: number
  source: Device
  message: string
}

interface ScenarioValue {
  snap: Snapshot
  issues: Issue[]
  nowSec: number
  nowMin: number
  sync: SyncEvent | null
  canUndo: boolean
  remindersOn: boolean
  resetKey: number
  commit: (source: Device, message: string, next: Snapshot) => void
  undo: (source: Device) => void
  reset: () => void
  setRemindersOn: (on: boolean) => void
}

const ScenarioContext = createContext<ScenarioValue | null>(null)

export function ScenarioProvider({ children }: { children: React.ReactNode }) {
  const [snap, setSnap] = useState<Snapshot>(initialSnapshot)
  const [history, setHistory] = useState<Snapshot[]>([])
  const [elapsed, setElapsed] = useState(0)
  const [sync, setSync] = useState<SyncEvent | null>(null)
  const [remindersOn, setRemindersOn] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  const nowSec = NOW_START_SEC + elapsed
  const nowMin = nowSec / 60
  const issues = useMemo(() => findIssues(snap, nowMin), [snap, nowMin])

  const commit = useCallback(
    (source: Device, message: string, next: Snapshot) => {
      setHistory((h) => [...h, snap])
      setSnap(next)
      setSync({ id: Date.now(), source, message })
    },
    [snap],
  )

  const undo = useCallback(
    (source: Device) => {
      const previous = history[history.length - 1]
      if (!previous) return
      setHistory((h) => h.slice(0, -1))
      setSnap(previous)
      setSync({ id: Date.now(), source, message: 'Last change undone' })
    },
    [history],
  )

  const reset = useCallback(() => {
    setSnap(initialSnapshot())
    setHistory([])
    setElapsed(0)
    setSync(null)
    setRemindersOn(false)
    setResetKey((k) => k + 1)
  }, [])

  const value: ScenarioValue = {
    snap,
    issues,
    nowSec,
    nowMin,
    sync,
    canUndo: history.length > 0,
    remindersOn,
    resetKey,
    commit,
    undo,
    reset,
    setRemindersOn,
  }

  return <ScenarioContext.Provider value={value}>{children}</ScenarioContext.Provider>
}

export function useScenario() {
  const ctx = useContext(ScenarioContext)
  if (!ctx) throw new Error('useScenario must be used inside ScenarioProvider')
  return ctx
}
