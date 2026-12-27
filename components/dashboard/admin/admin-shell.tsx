"use client"

import { Reveal } from "@/components/ui/reveal"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { AdminNavigation, adminRoot, groups } from "./admin-navigation"
import { DemoProvider } from "./demo-state"

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const page = groups.flatMap(({ links }) => links).find(({ path }) => adminRoot + path === pathname)
  const live = page && [
    "", "/analytics", "/seller-applications", "/users", "/sellers", "/categories", "/listings", "/orders", "/payments", "/reviews", "/contact",
  ].includes(page.path)

  return (
    <div className="min-h-dvh bg-[#f7faf9]">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-8">
        <aside className="lg:rounded-2xl lg:border lg:bg-white lg:p-3 lg:self-start">
          <AdminNavigation />
        </aside>
        <DemoProvider>
          <Reveal as="main" key={pathname} className="min-w-0 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{page?.title}</h1>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {live ? "Live" : "Demo"}
              </span>
            </div>
            {children}
          </Reveal>
        </DemoProvider>
      </div>
    </div>
  )
}
