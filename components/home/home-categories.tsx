"use client"

import {
  Bike,
  BookOpen,
  LampFloor,
  Laptop,
  Palette,
  Shapes,
  Shirt,
  type LucideIcon,
} from "lucide-react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { listPublicCategories, type PublicCategory } from "@/lib/public-categories"

const icons = new Map<string, LucideIcon>([
  ["electronics", Laptop],
  ["bicycles", Bike],
  ["books", BookOpen],
  ["home-living", LampFloor],
  ["fashion", Shirt],
  ["hobbies", Palette],
])

export function HomeCategories() {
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
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="site-container scroll-mt-6 pb-10 md:pb-16 lg:pb-20"
    >
      <h2
        id="categories-heading"
        className="mb-6 flex items-center gap-5 text-2xl font-semibold tracking-tight after:h-px after:flex-1 after:bg-border"
      >
        Categories
      </h2>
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
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-6">
          {categories.map(({ id, name, slug }) => {
            const Icon = icons.get(slug) ?? Shapes
            return (
              <li key={id}>
                <Link href={`/browse?category=${encodeURIComponent(slug)}`}
                  className="flex h-full min-h-36 flex-col items-center justify-center gap-3 rounded-xl border border-primary/15 bg-primary/5 p-3 text-center text-sm font-semibold wrap-anywhere hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-ring">
                  <span className="grid size-12 place-items-center rounded-2xl bg-white text-primary">
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                  </span>
                  {name}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
