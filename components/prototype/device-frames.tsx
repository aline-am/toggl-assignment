export function LaptopFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[856px] w-[1328px] flex-col items-center">
      <div className="rounded-t-[22px] bg-device p-6 pb-5 shadow-2xl">
        <div className="relative h-[800px] w-[1280px] overflow-hidden rounded-md bg-background">{children}</div>
      </div>
      <div className="h-4 w-[1328px] rounded-b-2xl bg-[#c9c4cc] shadow-lg" aria-hidden="true">
        <div className="mx-auto h-1.5 w-40 rounded-b-lg bg-[#aaa4ad]" />
      </div>
    </div>
  )
}

export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-[868px] w-[414px] rounded-[60px] bg-device p-3 shadow-2xl">
      <div className="relative h-[844px] w-[390px] overflow-hidden rounded-[48px] bg-background">
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[11px] z-50 h-[34px] w-[120px] -translate-x-1/2 rounded-full bg-device"
        />
        {children}
      </div>
    </div>
  )
}
