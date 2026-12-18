'use client'

import { RotateCcw } from 'lucide-react'
import { ScenarioProvider, useScenario } from '@/lib/store'
import { PhoneApp } from '@/components/mobile/phone-app'
import { WebApp } from '@/components/web/web-app'
import { LaptopFrame, PhoneFrame } from './device-frames'
import { ScaledFrame } from './scaled-frame'

export function PrototypeStage() {
  return (
    <ScenarioProvider>
      <Stage />
    </ScenarioProvider>
  )
}

function Stage() {
  const { reset, resetKey, issues } = useScenario()

  return (
    <div className="flex h-dvh flex-col bg-stage">
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-background px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-primary-foreground"
          >
            t
          </span>
          <div className="flex min-w-0 flex-col">
            <h1 className="truncate text-[14px] font-semibold leading-tight">Toggl — Home assignment</h1>
            <p className="truncate text-[12px] leading-tight text-muted-foreground">
              Day two: fix yesterday on the web, trust it on the phone
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden items-center gap-2 text-[12px] text-muted-foreground md:flex" aria-live="polite">
            <span
              aria-hidden="true"
              className={issues.length > 0 ? 'size-2 rounded-full bg-warning' : 'size-2 rounded-full bg-primary'}
            />
            {issues.length > 0 ? `${issues.length} issues on Thursday` : 'Thursday fixed'}
          </span>
          <button
            type="button"
            onClick={reset}
            className="flex h-9 items-center gap-2 rounded-lg border bg-background px-3 text-[13px] font-medium transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-2"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset scenario
          </button>
        </div>
      </header>

      <main key={resetKey} className="flex min-h-0 flex-1 gap-6 p-5">
        <section aria-label="Toggl web app on a laptop" className="flex min-w-0 flex-[2.6] flex-col gap-2">
          <ScaledFrame width={1328} height={856} className="min-h-0 flex-1">
            <LaptopFrame>
              <WebApp />
            </LaptopFrame>
          </ScaledFrame>
          <p className="text-center text-[12px] text-muted-foreground">Web · Friday morning, 9:12 AM</p>
        </section>
        <section aria-label="Toggl mobile app on a phone" className="flex min-w-0 flex-1 flex-col gap-2">
          <ScaledFrame width={414} height={868} className="min-h-0 flex-1">
            <PhoneFrame>
              <PhoneApp />
            </PhoneFrame>
          </ScaledFrame>
          <p className="text-center text-[12px] text-muted-foreground">iPhone · same account, live sync</p>
        </section>
      </main>
    </div>
  )
}
