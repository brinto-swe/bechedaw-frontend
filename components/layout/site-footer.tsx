import { Repeat2 } from "lucide-react"
import Link from "next/link"

import { exploreLinks } from "./site-navigation"

export function SiteFooter() {
  return (
    <footer className="border-t border-primary/15 bg-primary/5">
      <div className="site-container">
        <div className="flex flex-col gap-7 py-10 md:flex-row md:items-start md:justify-between md:py-12">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-md text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Repeat2 className="size-5" aria-hidden="true" />
              </span>
              Bechedaw
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
              A marketplace for people across Bangladesh to buy and sell
              secondhand goods.
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="mb-1 font-semibold tracking-tight">Explore</h2>
            <ul className="flex flex-col md:flex-row md:gap-6">
              {exploreLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="border-t border-primary/15 py-5 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Bechedaw
        </p>
      </div>
    </footer>
  )
}
