'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useScenario } from '@/lib/store'

export function DesktopReminder() {
  const { remindersOn } = useScenario()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!remindersOn) {
      setVisible(false)
      return
    }
    const a = setTimeout(() => setVisible(true), 900)
    const b = setTimeout(() => setVisible(false), 10500)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [remindersOn])

  if (!visible) return null
  return (
    <div
      role="status"
      className="absolute right-4 top-4 z-50 flex w-[360px] gap-3 rounded-2xl bg-background/95 p-3.5 shadow-2xl ring-1 ring-border backdrop-blur animate-in fade-in slide-in-from-right-4"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-[16px] font-bold text-primary-foreground">
        t
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="flex items-center justify-between text-[12px] text-muted-foreground">
          <span className="font-semibold uppercase tracking-wide">Toggl Track</span>
          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 hover:text-accent focus-visible:text-accent"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </p>
        <p className="text-[14px] font-semibold leading-snug">{'\u201CDesign sprint \u00B7 part 2\u201D ended at 5:00 PM'}</p>
        <p className="text-[13px] leading-snug text-foreground/80">Your timer is still running. Stop it at 5:00 PM?</p>
        <div className="mt-2.5 flex justify-end gap-2">
          <span className="rounded-full bg-muted px-3 py-1 text-[12px] font-medium">Keep running</span>
          <span className="rounded-full bg-primary px-3 py-1 text-[12px] font-semibold text-primary-foreground">
            Stop at 5:00 PM
          </span>
        </div>
      </div>
    </div>
  )
}
