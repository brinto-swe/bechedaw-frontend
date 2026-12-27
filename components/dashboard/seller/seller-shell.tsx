"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { groups, sellerRoot, SellerNavigation } from "./seller-navigation"

export function SellerShell({ children }: { children: ReactNode }) {
  const path = usePathname()
  const editing = path.startsWith(sellerRoot + "/listings/") && path.endsWith("/edit")
  const current = groups.flatMap(({ links }) => links).find((link) => sellerRoot + link.path === path || (editing && link.path === "/listings"))
  const live = current && ["", "/listings", "/create-listing", "/orders", "/earnings", "/reviews"].includes(current.path)
  const mixed = current?.path === "/profile"

  return (
    <div className="min-h-dvh bg-[#f7faf9]">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-8">
        <aside className="lg:self-start"><SellerNavigation /></aside>
        <main className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 id="seller-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">{editing ? "Edit listing" : current?.title}</h1>
            {!mixed && (
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {live ? "Live" : "Demo"}
              </span>
            )}
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}
