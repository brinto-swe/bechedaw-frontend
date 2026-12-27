"use client"

import { Reveal } from "@/components/ui/reveal"
import { ArrowRight } from "lucide-react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { listPublicCategories, type PublicCategory } from "@/lib/public-categories"

import { CategoryImage } from "@/components/listings/category-image"

export function HomeCategories({ showAll = false }: { showAll?: boolean }) {
  const [categories, setCategories] = useState<PublicCategory[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const items = await listPublicCategories(controller.signal)
        if (!controller.signal.aborted) setCategories(items)
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }

    void load()
    return () => controller.abort()
  }, [attempt])

  return (
    <Reveal
      id="categories"
      aria-labelledby="categories-heading"
      className="scroll-mt-6 bg-[#eef3ee] py-12 md:py-20"
    >
      <div className="site-container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Something for everyone</p>
            {showAll ? (
              <h1 id="categories-heading" className="text-3xl font-bold tracking-tight">All categories</h1>
            ) : (
              <h2 id="categories-heading" className="text-3xl font-bold tracking-tight">Explore by category</h2>
            )}
            <p className="text-muted-foreground">Find something for your home, your commute or your next hobby.</p>
          </div>
          <Link href={showAll ? "/browse" : "/categories"} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            {showAll ? "Browse everything" : "View all"} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      {failed ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-muted-foreground">Couldn’t load categories.</p>
          <Button variant="outline" className="h-11" onClick={() => {
            setFailed(false)
            setAttempt((value) => value + 1)
          }}>
            Retry
          </Button>
        </div>
      ) : !categories ? (
        <p role="status" className="text-sm text-muted-foreground">Loading categories…</p>
      ) : categories.length === 0 ? (
        <p role="status" className="text-sm text-muted-foreground">No categories available yet.</p>
      ) : (
        <ul className={showAll
          ? "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
          : "grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 max-lg:[&>li:nth-child(n+5)]:hidden lg:max-xl:[&>li:nth-child(n+7)]:hidden"}>
          {(showAll ? categories : categories.slice(0, 8)).map(({ id, name, slug, imageUrl, listingCount }) => (
            <li key={id} className="min-w-0">
              <Link href={`/browse?category=${encodeURIComponent(slug)}`}
                className="flex h-full flex-col items-center rounded-[1.25rem] bg-white px-2 py-5 text-center text-sm font-semibold wrap-anywhere transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-ring">
                <span className="mb-3 size-16"><CategoryImage slug={slug} imageUrl={imageUrl} /></span>
                {name}
                {listingCount !== undefined && (
                  <span className="mt-1 text-xs font-normal text-muted-foreground">
                    {listingCount} {listingCount === 1 ? "listing" : "listings"}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      </div>
    </Reveal>
  )
}
