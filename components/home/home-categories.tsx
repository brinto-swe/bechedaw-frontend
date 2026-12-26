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
import { Button } from "@/components/ui/button"

type Category = {
  id: string
  name: string
  slug: string
}

const icons = new Map<string, LucideIcon>([
  ["electronics", Laptop],
  ["bicycles", Bike],
  ["books", BookOpen],
  ["home-living", LampFloor],
  ["fashion", Shirt],
  ["hobbies", Palette],
])

export function HomeCategories() {
  const [categories, setCategories] = useState<Category[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const url = new URL("/api/categories", process.env.NEXT_PUBLIC_AUTH_BASE_URL)
        const response = await fetch(url, {
          credentials: "omit",
          cache: "no-store",
          signal: controller.signal,
        })
        if (!response.ok) throw new Error("Category request failed.")
        const items: Category[] = await response.json()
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
              <li
                key={id}
                className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl border border-primary/15 bg-primary/5 p-3 text-center text-sm font-semibold wrap-anywhere"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-white text-primary">
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                </span>
                {name}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
