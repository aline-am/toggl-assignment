# Toggl Track: Fix yesterday, trust it on the phone

An interactive prototype for the Toggl home assignment. A freelancer opens Toggl on Friday morning, finds that Thursday's time is wrong, fixes it on the web in seconds, and sees the corrected record on their phone right away.

**Live prototype:** toggl-assignment-ten.vercel.app

The web app and the iPhone app are shown side by side and share one live state, so every change on one appears on the other.

---

## The problem

Maya Ruiz is a freelancer who bills **Northwind's project** by the hour ($85/h). On Thursday she planned two blocks:

| Planned | Time |
| --- | --- |
| Design sprint · part 1 | 1:00 PM – 3:00 PM |
| Design sprint · part 2 | 3:00 PM – 5:00 PM |

What actually got logged went wrong in the three most common ways:

1. **Overlap.** She restarted the timer on the web, so two logs cover 1:50 PM – 2:10 PM and those 20 minutes are billed twice.
2. **Gap.** Nothing was logged from 2:30 PM to 4:30 PM, even though she worked as planned.
3. **Timer ran overnight.** She started a timer on her phone at 4:30 PM and forgot it, so it kept running until Friday morning.

Thursday shows **9h 20m logged against 4h 0m planned**. She can't send that invoice, and today the only fix is to find and edit each entry by hand.

## The solution

**Fix yesterday in one review.** On Friday, Toggl flags Thursday with a warning in the calendar header and opens a *Review yesterday* drawer. Each issue gets a plain-language explanation, a suggested fix that's already selected, and an alternative.

- **Apply this fix** resolves one issue, and its button changes to **Fixed**.
- **Apply all fixes** resolves everything in one click. The footer previews the result first (`9h 20m → 4h 0m / 4h 0m planned`).
- **Fix manually** opens an editor for the affected logs. Times show a pencil icon, so it's clear they can be edited. The editor checks the result live ("Two logs overlap by 20m", "Looks right, nothing double counted"). The back arrow returns to the review.
- **Or tell Toggl AI what happened.** She can describe the day in her own words ("I worked on part 1 from 13 to 15 and on part 2 from 15 to 17"). Toggl AI rebuilds Thursday as a preview, and nothing changes until she taps **Apply**.
- **Calendar entry points.** The untracked gap is drawn right in the calendar ("2h 0m untracked"). Clicking it asks for confirmation before logging it as planned, so it never fills without asking.
- **Undo** is available after applying.

When every issue is resolved, the drawer confirms **Thursday is ready to bill**, showing logged and planned time plus the billable amount.

**Trust it on the phone.** The phone shows the same record. Toasts on the phone ("Thursday fixed on the web") make the sync visible, and the corrected logs appear in the phone's calendar.

**Keep tomorrow clean.** The last step offers an opt-in nudge: *"Nudge me when a plan ends and a timer is still running."* It's sent to both the phone and the desktop, with **Stop at 5:00 PM** as the primary action, and can be turned off anytime in Admin settings. This deals with the cause, not just the symptom.

## How to walk through it

1. Stop the running timer on the phone (or from the review), as Maya does when she sits down Friday morning.
2. Read the three issues in the *Review yesterday* drawer.
3. Try each path: **Apply this fix**, **Fix manually**, the untracked block in the calendar, and **Or tell Toggl AI what happened**.
4. Watch the phone update after each change.
5. Turn on the nudge in *Keep tomorrow clean* to see the notification on both devices.
6. Use **Reset scenario** (top right) to start over at any point.

## Design decisions

- **Suggest, don't decide.** Every fix comes pre-selected but stays reversible: there's an alternative option, a manual editor, and Undo. Toggl AI only proposes, and the user confirms.
- **Explain in the user's terms.** Issues use times and project names ("Your 1:00 PM and 1:50 PM logs both cover..."), not system jargon.
- **One consistent action layout.** The primary action is always on the right and secondary actions on the left: in fix cards, popovers, the manual editor, and notifications.
- **Same names for the same work.** All of Thursday's logs come from a single timer session, so they keep the planned task name instead of generic labels.
- **The same warning icon everywhere.** Days with issues (Thursday, and Friday because of the running timer) show the same warning icon in the calendar header.
- **Built on Toggl's existing patterns.** The fix options extend what Toggl already offers on overlapping entries (shorten one or the other). The manual editor reuses the existing entry card, with clearer affordances for editing.

## Accessibility

- Semantic landmarks and real `button`s, radio groups and switches, with accessible names and `aria-live` toasts.
- Visible `focus-visible` rings on every interactive element.
- Hover states keep readable contrast. The light accent tint is only ever a background, never a text color.
- The CJK IME check before Enter-to-submit in the Toggl AI input.

## Scope and limitations

This is a prototype, so some things are simulated on purpose:

- **No backend.** Data is a fixed scenario held in React state (`lib/scenario.ts`) and resets on reload.
- **Toggl AI is simulated.** A local parser reads parts and time ranges from the message ("part 1 from 13 to 15", "from 1 PM to 3 PM", "from 15:00 - 17:00"). A real version would call an LLM with the day's logs and plan as context.
- **Sync is simulated.** Both devices read from one shared store, which stands in for real-time sync between clients.
- **Only the Thursday flow is built.** Other navigation (Reports, Projects, other weeks) is visual only.
- **Desktop-first presentation.** The stage is designed for a laptop or desktop browser. Below that width it scales down.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- TypeScript
- Tailwind CSS v4 with design tokens in `app/globals.css`
- [lucide-react](https://lucide.dev) icons
- Deployed on [Vercel](https://vercel.com)

## Project structure

```
app/
  layout.tsx            Root layout, fonts, metadata
  page.tsx              Renders the prototype stage
  globals.css           Design tokens (colors, radius, fonts)
components/
  prototype/            Stage, device frames, scaling, Reset scenario
  web/
    web-app.tsx         Web app shell
    week-calendar.tsx   Week view, issue overlays, gap popover
    fix-panel.tsx       "Review yesterday" drawer and fix cards
    manual-fix.tsx      "Fix manually" editor
    ai-fix.tsx          "Tell Toggl AI what happened" flow
    desktop-reminder.tsx Desktop notification for the nudge
  mobile/               iPhone app: timeline, sheets, notification
  ui/                   Shared primitives
lib/
  scenario.ts           The seeded Thursday data
  issues.ts             Issue detection (overlap, gap, running) and fixes
  store.tsx             Shared state for web and phone, undo, toasts
  layout.ts, format.ts  Calendar layout and time formatting helpers
```

All issue logic lives in `lib/issues.ts` as pure functions: `findIssues()` derives the issues from the current entries, and `applyOption()` returns a new snapshot. The UI never hard-codes "3 issues". It's recomputed from the data, so any combination of fixes stays consistent.

## Running locally

Requires Node.js 20+ and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm typecheck    # TypeScript check
pnpm build        # production build
```
