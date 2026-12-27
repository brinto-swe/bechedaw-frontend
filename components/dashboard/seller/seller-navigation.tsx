"use client"

import {
  ChevronDown, CircleUserRound, LayoutDashboard, Menu, Package, PlusCircle,
  ShoppingBag, ShoppingCart, Star, Wallet,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"

export const sellerRoot = "/dashboard/seller"
export const groups = [
  {
    label: "Storefront",
    links: [
      { title: "Overview", path: "", icon: LayoutDashboard },
      { title: "My listings", path: "/listings", icon: Package },
      { title: "Create listing", path: "/create-listing", icon: PlusCircle },
    ],
  },
  {
    label: "Transactions",
    links: [
      { title: "Orders", path: "/orders", icon: ShoppingBag },
      { title: "My purchases", path: "/purchases", icon: ShoppingCart },
      { title: "Earnings", path: "/earnings", icon: Wallet },
    ],
  },
  {
    label: "Account",
    links: [
      { title: "Reviews", path: "/reviews", icon: Star },
      { title: "Profile", path: "/profile", icon: CircleUserRound },
    ],
  },
]

export function SellerNavigation() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  function close() {
    setOpen(false)
    toggle.current?.focus()
  }

  return (
    <nav
      aria-label="Seller navigation"
      className="rounded-2xl border bg-white p-2 lg:p-4"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close()
      }}
    >
      <Button
        ref={toggle}
        variant="ghost"
        className="h-11 w-full justify-start gap-3 lg:hidden"
        aria-expanded={open}
        aria-controls="seller-links"
        onClick={() => setOpen(!open)}
      >
        <Menu aria-hidden="true" /> Seller menu
        <ChevronDown aria-hidden="true" className="ml-auto motion-safe:transition-transform group-aria-expanded/button:rotate-180" />
      </Button>
      <div id="seller-links" className={open ? "block" : "hidden lg:block"}>
        {groups.map(({ label, links }) => (
          <div key={label} className="space-y-1 py-2">
            <p className="px-3 py-1 text-xs font-medium text-muted-foreground">{label}</p>
            {links.map(({ path, title, icon: Icon }) => {
              const href = sellerRoot + path
              const active = pathname === href || (path === "/listings" && pathname.startsWith(href + "/"))
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => { if (open) close() }}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    active ? "bg-primary/10 text-primary" : "hover:bg-primary/5"
                  }`}
                >
                  <Icon className="size-[18px]" aria-hidden="true" />
                  {title}
                </Link>
              )
            })}
          </div>
        ))}
      </div>
    </nav>
  )
}
