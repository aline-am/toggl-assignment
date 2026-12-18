import {
  Bell,
  ChartColumn,
  ChevronDown,
  ChevronUp,
  CircleArrowUp,
  CircleCheck,
  Clock,
  Folder,
  List,
  PanelLeft,
  Play,
  Settings,
  Sparkles,
  Star,
  TreePalm,
  User,
  AlignLeft,
  type LucideIcon,
} from 'lucide-react'

function NavItem({ icon: Icon, label, starred }: { icon: LucideIcon; label: string; starred?: boolean }) {
  return (
    <li>
      <button
        type="button"
        className="flex h-9 w-full items-center gap-3 rounded-lg px-2 text-[15px] text-foreground/85 transition-colors hover:bg-secondary hover:text-primary"
      >
        <Icon className="size-[18px] shrink-0 stroke-[1.75]" aria-hidden="true" />
        <span className="flex-1 text-left">{label}</span>
        {starred && <Star className="size-3.5 fill-muted-foreground/50 text-muted-foreground/50" aria-hidden="true" />}
      </button>
    </li>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="flex items-center gap-1 px-2 text-[13px] font-medium text-foreground/70">
        {title}
        <ChevronDown className="size-3.5" aria-hidden="true" />
      </p>
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  )
}

export function WebSidebar() {
  return (
    <nav aria-label="Main" className="flex w-[218px] shrink-0 flex-col gap-5 border-r bg-muted px-3 pb-3 pt-5">
      <div className="flex items-center justify-between px-2">
        <button type="button" className="flex min-w-0 items-center gap-2 text-[15px] font-semibold">
          <span className="truncate">{"Maya's workspace"}</span>
          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
        </button>
        <PanelLeft className="size-[18px] text-foreground/70" aria-hidden="true" />
      </div>

      <button
        type="button"
        className="flex h-10 items-center gap-2 rounded-xl bg-[#ece8ec] px-3 text-[14px] text-foreground/80"
      >
        <Sparkles className="size-4 text-primary" aria-hidden="true" />
        <span className="flex-1 text-left">Ask Toggl AI...</span>
        <kbd className="rounded bg-background/70 px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground">⌘K</kbd>
      </button>

      <div className="flex items-center gap-2">
        <span className="flex h-10 flex-1 items-center gap-3 rounded-lg bg-secondary px-2 text-[15px] font-medium text-primary">
          <Clock className="size-[18px]" aria-hidden="true" />
          Timer
        </span>
        <Play className="mr-1 size-4 fill-foreground" aria-hidden="true" />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-hidden">
        <Group title="Analyze">
          <NavItem icon={ChartColumn} label="Reports" />
        </Group>
        <Group title="Plan">
          <NavItem icon={Folder} label="Projects" />
          <NavItem icon={List} label="Tasks" />
          <NavItem icon={AlignLeft} label="Timeline" starred />
        </Group>
        <Group title="Manage">
          <NavItem icon={User} label="Members" />
          <NavItem icon={CircleCheck} label="Approvals" starred />
          <NavItem icon={TreePalm} label="Time off" starred />
        </Group>
      </div>

      <div className="flex flex-col gap-1 border-t pt-3">
        <div className="mb-1 flex h-10 items-center gap-2 rounded-xl border bg-background px-3 text-[14px] shadow-sm">
          <span className="size-4 rounded-full border-2 border-primary" aria-hidden="true" />
          <span className="flex-1 font-medium">Setup done!</span>
          <span className="text-muted-foreground">4/4</span>
          <ChevronUp className="size-4" aria-hidden="true" />
        </div>
        <div className="flex h-9 items-center gap-3 px-2 text-[15px] font-medium text-primary">
          <CircleArrowUp className="size-[18px]" aria-hidden="true" />
          <span className="flex-1">Upgrade</span>
          <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-semibold tracking-wide">30 DAYS</span>
        </div>
        <div className="flex h-9 items-center gap-3 px-2 text-[15px] text-foreground/85">
          <Settings className="size-[18px]" aria-hidden="true" />
          Admin settings
        </div>
        <div className="mt-1 flex items-center gap-3 border-t px-2 pt-3">
          <span className="flex size-7 items-center justify-center rounded-full border bg-background text-[11px] font-semibold">
            MR
          </span>
          <span className="flex-1 text-[15px]">Maya Ruiz</span>
          <Bell className="size-[18px] text-foreground/70" aria-hidden="true" />
        </div>
      </div>
    </nav>
  )
}
