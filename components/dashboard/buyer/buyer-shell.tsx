"use client"

import { Reveal } from "@/components/ui/reveal"
import { ChevronDown, CircleUserRound, Heart, LayoutDashboard, LogOut, Menu, ShoppingBag } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef, useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { useSignOut } from "@/components/auth/use-sign-out"
import { ordersRoot } from "@/lib/buyer-orders"

const links = [
  { href: "/dashboard/buyer", title: "Overview", icon: LayoutDashboard },
  { href: ordersRoot, title: "My Orders", icon: ShoppingBag },
  { href: "/dashboard/buyer/wishlist", title: "Wishlist", icon: Heart },
  { href: "/dashboard/buyer/profile", title: "Profile", icon: CircleUserRound },
]

export function BuyerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const { signOut, pending, failed } = useSignOut()
  const detail = pathname.startsWith(ordersRoot + "/")
  const current = links.find(({ href }) => href === (detail ? ordersRoot : pathname))

  function close() {
    setOpen(false)
    toggle.current?.focus()
  }

  return (
    <div className="bg-[#f7faf9]">
      <div className="site-container grid gap-6 py-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8 lg:py-8">
        <nav aria-label="Buyer navigation" className="self-start rounded-2xl border bg-white p-2 lg:p-4"
          onKeyDown={(event) => { if (open && event.key === "Escape") close() }}>
          <Button ref={toggle} variant="ghost" className="h-11 w-full justify-start gap-3 lg:hidden"
            aria-expanded={open} aria-controls="buyer-links" onClick={() => setOpen(!open)}>
            <Menu aria-hidden="true" /> Buyer menu
            <ChevronDown aria-hidden="true" className="ml-auto motion-safe:transition-transform group-aria-expanded/button:rotate-180" />
          </Button>
          <div id="buyer-links" className={open ? "block" : "hidden lg:block"}>
            <p className="px-3 py-2 text-sm font-semibold text-primary">Buyer dashboard</p>
            {links.map(({ href, title, icon: Icon }) => (
              <Link key={href} href={href} aria-current={current?.href === href ? "page" : undefined}
                onClick={() => { if (open) close() }}
                className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium hover:bg-primary/5 focus-visible:outline-2 aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary">
                <Icon className="size-[18px]" aria-hidden="true" /> {title}
              </Link>
            ))}
            <div className="mt-3 border-t pt-2">
              <Button variant="ghost" className="h-11 w-full justify-start gap-3 px-3" onClick={signOut} disabled={pending}>
                <LogOut aria-hidden="true" /> {pending ? "Signing out…" : "Sign out"}
              </Button>
              {failed && <p role="alert" className="px-3 text-sm text-destructive">Couldn’t sign out. Please try again.</p>}
            </div>
          </div>
        </nav>
        <Reveal as="main" key={pathname} className="min-w-0 space-y-6">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{detail ? "Order details" : current?.title}</h1>
          {children}
        </Reveal>
      </div>
    </div>
  )
}
