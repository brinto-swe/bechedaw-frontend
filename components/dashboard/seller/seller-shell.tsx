"use client"

import { CircleUserRound, Store } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { SignOutButton } from "@/components/auth/sign-out-button"
import { groups, sellerRoot, SellerNavigation } from "./seller-navigation"

export function SellerShell({ children }: { children: ReactNode }) {
  const path = usePathname()
  const current = groups.flatMap(({ links }) => links).find((link) => sellerRoot + link.path === path)
  const live = current?.path === "/listings" || current?.path === "/create-listing" || current?.path === "/orders"
  const mixed = current?.path === "" || current?.path === "/profile"

  return (
    <div className="min-h-dvh bg-[#f7faf9]">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-4 lg:px-8">
          <Link href={sellerRoot} className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
              <Store aria-hidden="true" className="size-5" />
            </span>
            Bechedaw <span className="border-l pl-2 text-sm font-medium text-muted-foreground">Seller</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={sellerRoot + "/profile"} aria-label="Account profile"
              className="grid size-11 place-items-center rounded-full bg-primary/10 text-primary focus-visible:outline-2">
              <CircleUserRound aria-hidden="true" className="size-5" />
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-8">
        <aside className="lg:self-start"><SellerNavigation /></aside>
        <main className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 id="seller-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">{current?.title}</h1>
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
