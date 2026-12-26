"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShoppingBag } from "lucide-react"
import type { ReactNode } from "react"
import { SignOutButton } from "@/components/auth/sign-out-button"
import { AdminNavigation, adminRoot, groups } from "./admin-navigation"
import { DemoProvider } from "./demo-state"

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const page = groups.flatMap(({ links }) => links).find(({ path }) => adminRoot + path === pathname)
  const live = page && ["/seller-applications", "/users", "/sellers", "/categories", "/listings", "/orders", "/payments"].includes(page.path)

  return (
    <div className="min-h-dvh bg-[#f7faf9]">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-4 lg:px-8">
          <Link href={adminRoot} className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
              <ShoppingBag className="size-5" aria-hidden="true" />
            </span>
            Bechedaw <span className="border-l pl-2 text-sm font-medium text-muted-foreground">Admin</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3"><SignOutButton /></div>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-8">
        <aside className="lg:rounded-2xl lg:border lg:bg-white lg:p-3 lg:self-start">
          <AdminNavigation />
        </aside>
        <main className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{page?.title}</h1>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {live ? "Live" : "Demo"}
            </span>
          </div>
          <DemoProvider>{children}</DemoProvider>
        </main>
      </div>
    </div>
  )
}
