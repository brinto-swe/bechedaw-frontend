"use client"

import {
  ChartNoAxesCombined, ChevronDown, CircleUserRound, ClipboardCheck, CreditCard,
  Flag, LayoutDashboard, Mail, Menu, PackageSearch, ShoppingBag, Star, Store, Tags, Users,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"

export const groups = [
  {
    name: "Workspace",
    links: [
      { title: "Overview", path: "", icon: LayoutDashboard },
      { title: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
    ],
  },
  {
    name: "People",
    links: [
      { title: "Users", path: "/users", icon: Users },
      { title: "Sellers", path: "/sellers", icon: Store },
      { title: "Seller applications", path: "/seller-applications", icon: ClipboardCheck },
    ],
  },
  {
    name: "Marketplace",
    links: [
      { title: "Listing moderation", path: "/listings", icon: PackageSearch },
      { title: "Categories", path: "/categories", icon: Tags },
      { title: "Orders", path: "/orders", icon: ShoppingBag },
      { title: "Payments", path: "/payments", icon: CreditCard },
    ],
  },
  {
    name: "Community",
    links: [
      { title: "Reviews", path: "/reviews", icon: Star },
      { title: "Contact inbox", path: "/contact", icon: Mail },
      { title: "Reports", path: "/reports", icon: Flag },
    ],
  },
  { name: "Account", links: [{ title: "Profile", path: "/profile", icon: CircleUserRound }] },
]

export const adminRoot = "/dashboard/admin"

export function AdminNavigation() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  function close() {
    setOpen(false)
    toggle.current?.focus()
  }

  return (
    <nav
      aria-label="Admin navigation"
      className="rounded-2xl border bg-white p-2 lg:border-0 lg:p-0"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) close()
      }}
    >
      <Button
        ref={toggle}
        variant="ghost"
        className="h-11 w-full justify-start gap-3 lg:hidden"
        aria-controls="admin-links"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Menu aria-hidden="true" /> Admin menu
        <ChevronDown aria-hidden="true" className="ml-auto motion-safe:transition-transform group-aria-expanded/button:rotate-180" />
      </Button>
      <div id="admin-links" className={open ? "block" : "hidden lg:block"}>
        {groups.map(({ name, links }) => (
          <div key={name} className="space-y-1 py-2">
            <p className="px-3 py-1 text-xs font-medium text-muted-foreground">{name}</p>
            {links.map(({ title, path, icon: Icon }) => {
              const href = adminRoot + path
              const active = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => { if (open) close() }}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    active ? "bg-primary/10 font-semibold text-primary" : "font-medium hover:bg-primary/5"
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
