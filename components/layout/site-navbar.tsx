"use client"

import { Menu, Search, ShoppingBag, X } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useRef, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { AccountMenu } from "./account-menu"
import { exploreLinks } from "./site-navigation"

const links = [
  { href: "/", label: "Home" },
  ...exploreLinks,
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
]

function ListingSearch({ close }: { close: () => void }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const search = pathname === "/browse" ? params.get("search") ?? "" : ""

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = String(new FormData(event.currentTarget).get("search") ?? "").trim()
    close()
    router.push(term ? `/browse?${new URLSearchParams({ search: term })}` : "/browse")
  }

  return (
    <form role="search" onSubmit={submit} className="flex h-11 min-w-0 items-center rounded-2xl bg-muted px-1 focus-within:ring-2 focus-within:ring-ring">
      <Button type="submit" variant="ghost" size="icon" className="size-10 rounded-xl text-muted-foreground"
        aria-label="Search listings">
        <Search className="size-5" aria-hidden="true" />
      </Button>
      <input key={pathname + search} type="search" name="search" defaultValue={search} maxLength={100}
        aria-label="Search products" placeholder="Search listings…"
        className="h-full min-w-0 flex-1 bg-transparent pr-3 text-base outline-none placeholder:text-muted-foreground lg:text-sm" />
    </form>
  )
}

export function SiteNavbar() {
  const [isOpen, setIsOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const close = () => setIsOpen(false)
  const guests = !session && !isPending

  return (
    <header className="border-b bg-background">
      <div className="bg-primary/10 px-4 py-2 text-center text-xs font-medium text-primary sm:text-sm">
        Give everyday items a second life.{" "}
        <Link href="/about" className="underline underline-offset-4" onClick={close}>Discover our story →</Link>
      </div>
      <nav aria-label="Main"
        className="site-container grid grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-3 py-3 lg:grid-cols-[auto_1fr_minmax(9rem,12rem)_auto] lg:py-5 xl:grid-cols-[auto_1fr_minmax(12rem,17rem)_auto] xl:gap-x-5"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close()
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen) {
            close()
            toggle.current?.focus()
          }
        }}
      >
        <Link href="/" onClick={close}
          className="flex w-fit items-center gap-2 rounded-md text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 xl:text-2xl">
          <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
            <ShoppingBag className="size-5" aria-hidden="true" />
          </span>
          <span>bechedaw<span className="text-primary">.</span></span>
        </Link>
        <Button ref={toggle} type="button" variant="ghost" size="icon-lg"
          className="col-start-3 row-start-1 size-11 lg:hidden"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen} aria-controls="site-navigation-links"
          onClick={() => setIsOpen((open) => !open)}>
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
        <ul id="site-navigation-links" className={cn(
          "col-span-full row-start-3 border-t pt-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:flex lg:justify-center lg:border-0 lg:pt-0 xl:gap-3",
          !isOpen && "hidden"
        )}>
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} aria-current={pathname === href ? "page" : undefined}
                className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold whitespace-nowrap hover:text-primary focus-visible:outline-2 aria-[current=page]:text-primary"
                onClick={close}>
                {label}
              </Link>
            </li>
          ))}
          {guests && (
            <li className="flex items-center gap-4 border-t pt-3 lg:hidden">
              <Link href="/login" onClick={close} className="px-2 font-semibold text-primary">Log in</Link>
              <Button render={<Link href="/register" />} nativeButton={false} onClick={close}>Sign up</Button>
            </li>
          )}
        </ul>
        <div className="col-span-full row-start-2 lg:col-span-1 lg:col-start-3 lg:row-start-1">
          <Suspense fallback={<div className="h-11 rounded-2xl bg-muted" />}>
            <ListingSearch close={close} />
          </Suspense>
        </div>
        <div className="col-start-2 row-start-1 flex items-center gap-4 lg:col-start-4">
          {session ? (
            <AccountMenu key={session.user.id} name={session.user.name} image={session.user.image} />
          ) : guests ? (
            <div className="hidden items-center gap-4 lg:flex">
              <Link href="/login" className="text-sm font-semibold hover:text-primary">Log in</Link>
              <Button render={<Link href="/register" />} nativeButton={false} className="h-10 rounded-xl px-4">Sign up</Button>
            </div>
          ) : <span className="size-10 rounded-full bg-muted" aria-label="Checking session" role="status" />}
        </div>
      </nav>
    </header>
  )
}
