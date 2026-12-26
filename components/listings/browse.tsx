"use client"

import { ChevronDown, SlidersHorizontal } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { listPublicCategories, type PublicCategory } from "@/lib/public-categories"
import { listingFilters } from "@/lib/public-listings"
import { ListingResults } from "./listing-results"

const field = "h-11 min-w-0 w-full rounded-xl border border-[#dfe5df] bg-white px-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
const label = "grid min-w-0 gap-2 text-sm font-semibold"
const filters = ["search", "category", "condition", "location", "minPrice", "maxPrice"]

function browseHref(query: URLSearchParams) {
  return query.size ? `/browse?${query}` : "/browse"
}

function FilterSelect({ name, title, placeholder, value, options }: {
  name: string
  title: string
  placeholder: string
  value: string
  options: string[]
}) {
  const choices = [...new Set([...options, value])].filter(Boolean).sort((a, b) => a.localeCompare(b))
  return (
    <label className={label}>
      {title}
      <select className={field} name={name} defaultValue={value}>
        <option value="">{placeholder}</option>
        {choices.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  )
}

function Filters({ query }: { query: URLSearchParams }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [categories, setCategories] = useState<PublicCategory[]>()
  const [options, setOptions] = useState<{ conditions: string[]; locations: string[] }>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState("")
  const category = query.get("category") ?? ""

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    setFailed(false)
    listPublicCategories(signal).then((items) => {
      if (!signal.aborted) setCategories(items)
    }).catch(() => { if (!signal.aborted) setFailed(true) })
    listingFilters(signal).then((items) => {
      if (!signal.aborted) setOptions(items)
    }).catch(() => { if (!signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt])

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const next = new URLSearchParams()
    for (const key of filters) {
      const value = String(form.get(key) ?? "").trim()
      if (value) next.set(key, value)
    }
    if (next.has("minPrice") && next.has("maxPrice") && Number(next.get("minPrice")) > Number(next.get("maxPrice"))) {
      setError("Maximum price must be at least the minimum price.")
      return
    }
    if (query.has("sort")) next.set("sort", query.get("sort")!)
    setOpen(false)
    router.push(browseHref(next))
  }

  return (
    <form onSubmit={apply} onChange={() => setError("")}
      className="self-start rounded-[1.25rem] border border-[#dfe5df] bg-white p-4 lg:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="hidden font-bold lg:block">Filters</h2>
        <Button variant="ghost" type="button" aria-expanded={open} aria-controls="listing-filters"
          className="h-10 px-1 lg:hidden" onClick={() => setOpen(!open)}>
          <SlidersHorizontal aria-hidden="true" /> Filters <ChevronDown aria-hidden="true" />
        </Button>
        <Button variant="link" type="button" className="px-0 text-xs font-semibold" onClick={(event) => {
          event.currentTarget.form?.reset()
          setError("")
          setOpen(false)
          router.push("/browse")
        }}>Clear all</Button>
      </div>
      <div id="listing-filters" className={`mt-4 gap-4 lg:grid ${open ? "grid" : "hidden"}`}>
        <label className={label}>
          Search
          <input type="search" name="search" maxLength={100} defaultValue={query.get("search") ?? ""}
            placeholder="Search for an item" className={field} />
        </label>
        <label className={label}>
          Category
          <select name="category" className={field} defaultValue={category}>
            <option value="">All categories</option>
            {category && !categories?.some(({ slug }) => slug === category) && <option value={category}>{category}</option>}
            {categories?.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
          </select>
        </label>
        <FilterSelect name="condition" title="Condition" placeholder="Any condition"
          value={query.get("condition") ?? ""} options={options?.conditions ?? []} />
        <FilterSelect name="location" title="Location" placeholder="All locations"
          value={query.get("location") ?? ""} options={options?.locations ?? []} />
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-semibold">Price range (৳)</legend>
          <div className="grid grid-cols-2 gap-2">
            {["minPrice", "maxPrice"].map((key) => (
              <input key={key} name={key} className={field} type="number" min="0" step="0.01" inputMode="decimal"
                aria-label={key === "minPrice" ? "Minimum price (BDT)" : "Maximum price (BDT)"}
                placeholder={key === "minPrice" ? "Min" : "Max"} defaultValue={query.get(key) ?? ""} />
            ))}
          </div>
        </fieldset>
        {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        {failed && (
          <div className="space-y-2 text-sm">
            <p role="alert">Some filter options couldn’t load.</p>
            <Button type="button" variant="outline" onClick={() => setAttempt((n) => n + 1)}>Retry options</Button>
          </div>
        )}
        <Button type="submit" className="h-11">Apply filters</Button>
      </div>
    </form>
  )
}

export function Browse({ buyer }: { buyer: boolean }) {
  const router = useRouter()
  const params = useSearchParams()
  const query = new URLSearchParams()
  for (const key of [...filters, "sort", "page"]) {
    const value = params.get(key)
    if (value) query.set(key, value)
  }
  const filterKey = new URLSearchParams(query)
  filterKey.delete("page")
  const request = new URLSearchParams(query)
  request.set("limit", "9")
  request.set("page", query.get("page") ?? "1")

  function pageHref(page: number) {
    const next = new URLSearchParams(filterKey)
    if (page > 1) next.set("page", String(page))
    return browseHref(next)
  }

  function sortBy(value: string) {
    const next = new URLSearchParams(filterKey)
    if (value === "newest") next.delete("sort")
    else next.set("sort", value)
    router.push(browseHref(next))
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <Filters key={filterKey.toString()} query={query} />
      <section aria-label="Browse results" className="min-w-0 space-y-5">
        <ListingResults key={query.toString()} path={`?${request}`} from={browseHref(query)} pageHref={pageHref} buyer={buyer}
          sort={
            <select aria-label="Sort by" className={`${field} max-w-48`} value={query.get("sort") ?? "newest"}
              onChange={(event) => sortBy(event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="price-asc">Lowest price</option>
              <option value="price-desc">Highest price</option>
            </select>
          }
        />
      </section>
    </div>
  )
}
