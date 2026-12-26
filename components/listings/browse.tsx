"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { listPublicCategories, type PublicCategory } from "@/lib/public-categories"
import { ListingResults } from "./listing-results"

const field = "h-11 min-w-0 w-full rounded-xl border bg-white px-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
const label = "grid min-w-0 gap-2 text-sm font-medium"
const filters = ["search", "category", "condition", "minPrice", "maxPrice", "sort"]

function Filters({ query }: { query: URLSearchParams }) {
  const router = useRouter()
  const [categories, setCategories] = useState<PublicCategory[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const category = query.get("category") ?? ""
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    listPublicCategories(controller.signal)
      .then((items) => { if (!controller.signal.aborted) setCategories(items) })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt])

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const next = new URLSearchParams()
    for (const key of filters) {
      const value = String(form.get(key) ?? "").trim()
      if (value && !(key === "sort" && value === "newest")) next.set(key, value)
    }
    if (next.has("minPrice") && next.has("maxPrice") && Number(next.get("minPrice")) > Number(next.get("maxPrice"))) {
      setError("Maximum price must be at least the minimum price.")
      return
    }
    router.push(next.size ? `/browse?${next}` : "/browse")
  }

  return (
    <form onSubmit={apply} onChange={() => setError("")} className="grid gap-4 rounded-2xl bg-primary/5 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
      <label className={`${label} lg:col-span-2`}>
        Search
        <input className={field} name="search" type="search" maxLength={100} defaultValue={query.get("search") ?? ""} placeholder="Search titles and descriptions" />
      </label>
      <label className={label}>
        Category
        <select name="category" className={field} defaultValue={category}>
          <option value="">All categories</option>
          {category && !categories?.some((item) => item.slug === category) && <option value={category}>{category}</option>}
          {categories?.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
        </select>
      </label>
      <label className={label}>
        Condition
        <input name="condition" className={field} maxLength={60} defaultValue={query.get("condition") ?? ""} placeholder="Any condition" />
      </label>
      {["minPrice", "maxPrice"].map((key) => (
        <label key={key} className={label}>
          {key === "minPrice" ? "Minimum price (BDT)" : "Maximum price (BDT)"}
          <input name={key} className={field} type="number" min="0" step="0.01" inputMode="decimal" defaultValue={query.get(key) ?? ""} />
        </label>
      ))}
      <label className={label}>
        Sort by
        <select name="sort" className={field} defaultValue={query.get("sort") ?? "newest"}>
          <option value="newest">Newest first</option>
          <option value="price-asc">Lowest price</option>
          <option value="price-desc">Highest price</option>
        </select>
      </label>
      <div className="flex flex-wrap items-end gap-2">
        <Button type="submit" className="h-11 px-4">Apply filters</Button>
        <Button type="button" variant="outline" className="h-11" onClick={(event) => {
          event.currentTarget.form?.reset()
          setError("")
          router.push("/browse")
        }}>Clear filters</Button>
      </div>
      {error && <p role="alert" className="text-sm text-red-800 sm:col-span-2">{error}</p>}
      {failed && (
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <p role="alert">Couldn’t load categories.</p>
          <Button type="button" variant="outline" onClick={() => { setFailed(false); setAttempt((n) => n + 1) }}>Retry categories</Button>
        </div>
      )}
    </form>
  )
}

function Results({ query, buyer }: { query: URLSearchParams; buyer: boolean }) {
  const params = new URLSearchParams(query)
  params.set("page", query.get("page") ?? "1")
  params.set("limit", "12")

  function pageHref(page: number) {
    const next = new URLSearchParams(query)
    next.set("page", String(page))
    return `/browse?${next}`
  }

  return <ListingResults path={`?${params}`} pageHref={pageHref} buyer={buyer} />
}

export function Browse({ buyer }: { buyer: boolean }) {
  const params = useSearchParams()
  const query = new URLSearchParams()
  for (const key of [...filters, "page"]) {
    const value = params.get(key)
    if (value) query.set(key, value)
  }
  const filterKey = new URLSearchParams(query)
  filterKey.delete("page")
  return (
    <>
      <Filters key={`filters:${filterKey}`} query={query} />
      <Results key={`results:${query}`} query={query} buyer={buyer} />
    </>
  )
}
