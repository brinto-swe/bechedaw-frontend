import type { ReactNode } from "react"

import { SignOutButton } from "@/components/auth/sign-out-button"
import { AdminNavigation } from "./admin-navigation"

export function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="site-container grid gap-6 py-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 lg:py-12">
      <AdminNavigation />
      <div className="min-w-0 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
          <div>
            <p className="mb-2 text-sm font-medium text-primary">Admin dashboard</p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SignOutButton />
          </div>
        </header>
        {children}
      </div>
    </main>
  )
}
