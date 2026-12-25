"use client"

import { Menu, X } from "lucide-react"
import Link from "next/link"
import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const links = [{ href: "/", label: "Home" }]

export function SiteNavbar() {
  const [isOpen, setIsOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  return (
    <header className="border-b border-border bg-background">
      <nav
        aria-label="Main"
        className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between px-6"
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen) {
            setIsOpen(false)
            toggle.current?.focus()
          }
        }}
      >
        <Link
          href="/"
          className="rounded-sm text-xl font-bold tracking-tight text-primary focus-visible:outline-2 focus-visible:outline-offset-4"
          onClick={() => setIsOpen(false)}
        >
          Bechedaw
        </Link>
        <Button
          ref={toggle}
          type="button"
          variant="ghost"
          size="icon-lg"
          className="md:hidden"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          aria-controls="site-navigation-links"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
        <ul
          id="site-navigation-links"
          className={cn(
            "w-full border-t border-border py-2 md:flex md:w-auto md:border-0 md:py-0",
            !isOpen && "hidden"
          )}
        >
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="block rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2"
                onClick={() => setIsOpen(false)}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
