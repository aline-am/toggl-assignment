export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
      <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground">
        Home assignment
      </p>
      <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
        Toggl
      </h1>
      <p className="max-w-md text-pretty leading-relaxed text-muted-foreground">
        Project scaffold is ready. The prototype will be built here.
      </p>
    </main>
  )
}
