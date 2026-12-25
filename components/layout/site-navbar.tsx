"use client"

import { House, LogIn, Menu, Repeat2, UserPlus, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { exploreLinks } from "./site-navigation"

const links = [
  { href: "/", label: "Home", icon: House },
  ...exploreLinks,
  { href: "/login", label: "Log in", icon: LogIn },
  { href: "/register", label: "Sign up", icon: UserPlus },
]

export function SiteNavbar() {
  const [isOpen, setIsOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()

  return (
    <header className="border-b border-border bg-background">
      <nav
        aria-label="Main"
        className="site-container flex min-h-16 flex-wrap items-center justify-between gap-x-10 md:min-h-[76px]"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsOpen(false)
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen) {
            setIsOpen(false)
            toggle.current?.focus()
          }
        }}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4"
          onClick={() => setIsOpen(false)}
        >
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Repeat2 className="size-5" aria-hidden="true" />
          </span>
          Bechedaw
        </Link>
        <Button
          ref={toggle}
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-11 md:hidden"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          aria-controls="site-navigation-links"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
        <ul
          id="site-navigation-links"
          className={cn(
            "w-full border-t border-border py-3 md:flex md:w-auto md:gap-3 md:border-0 md:py-0",
            !isOpen && "hidden"
          )}
        >
          {links.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="flex min-h-11 items-center gap-2 rounded-lg px-3.5 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary md:min-h-9"
                onClick={() => {
                  if (isOpen) toggle.current?.focus()
                  setIsOpen(false)
                }}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
