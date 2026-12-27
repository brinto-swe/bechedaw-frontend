import { ArrowRight, ShoppingBag } from "lucide-react"
import Link from "next/link"

import { exploreLinks } from "./site-navigation"

export function SiteFooter() {
  return (
    <footer className="bg-[#143d36] text-white">
      <div className="site-container">
        <div className="grid gap-x-8 gap-y-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.35fr] lg:py-16">
          <div className="min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-md text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
                <ShoppingBag className="size-5" aria-hidden="true" />
              </span>
              <span>bechedaw<span className="text-teal-300">.</span></span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/75">
              Give good things a second life. Buy and sell with your community across Bangladesh.
            </p>
          </div>
          <nav aria-label="Explore">
            <h2 className="mb-4 font-semibold tracking-tight">Explore</h2>
            <ul className="space-y-3 text-sm text-white/75">
              {[...exploreLinks, { href: "/dashboard/seller/create-listing", label: "Start selling" }].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-6 items-center rounded-sm hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="About">
            <h2 className="mb-4 font-semibold tracking-tight">About</h2>
            <ul className="space-y-3 text-sm text-white/75">
              <li><Link className="hover:text-white hover:underline" href="/about">Our story</Link></li>
              <li><Link className="hover:text-white hover:underline" href="/contact">Contact us</Link></li>
              <li><Link className="hover:text-white hover:underline" href="/terms">Terms</Link></li>
              <li><Link className="hover:text-white hover:underline" href="/#how-it-works-heading">How it works</Link></li>
            </ul>
          </nav>
          <div className="min-w-0">
            <h2 className="font-semibold tracking-tight">Find your next favorite</h2>
            <p className="mt-4 text-sm leading-6 text-white/75">Search secondhand listings near you.</p>
            <form action="/browse" role="search" aria-label="Footer search" className="mt-4 flex overflow-hidden rounded-2xl bg-white focus-within:ring-2 focus-within:ring-white">
              <input name="search" type="search" aria-label="Search listings" placeholder="What are you looking for?"
                maxLength={100} required className="h-12 min-w-0 flex-1 px-3 text-sm text-foreground outline-none" />
              <button type="submit" aria-label="Search listings" className="grid w-12 shrink-0 place-items-center bg-[#f5bc57] text-foreground hover:bg-amber-300 focus-visible:outline-2 focus-visible:-outline-offset-4">
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
        <p className="border-t border-white/15 py-6 text-sm text-white/70 max-sm:pb-20">
          © {new Date().getFullYear()} Bechedaw. Made for better second lives.
        </p>
      </div>
    </footer>
  )
}
