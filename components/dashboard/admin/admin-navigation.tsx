"use client"

import { ChevronDown, ClipboardCheck, Menu } from "lucide-react"
import Link from "next/link"
import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"

export function AdminNavigation() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  function close() {
    setOpen(false)
    toggle.current?.focus()
  }

  return (
    <nav
      aria-label="Admin navigation"
      className="self-start rounded-2xl border bg-primary/5 p-2 lg:p-4"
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
        <Menu aria-hidden="true" />
        Admin menu
        <ChevronDown aria-hidden="true" className={open ? "ml-auto rotate-180" : "ml-auto"} />
      </Button>
      <div id="admin-links" className={open ? "block" : "hidden lg:block"}>
        <p className="px-3 py-3 text-sm font-medium text-muted-foreground">Approvals</p>
        <Link
          href="/dashboard/admin"
          aria-current="page"
          onClick={() => { if (open) close() }}
          className="flex items-center gap-3 rounded-xl bg-primary/10 px-3 py-3 text-sm font-semibold text-primary hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <ClipboardCheck aria-hidden="true" className="size-5" />
          Seller applications
        </Link>
      </div>
    </nav>
  )
}
