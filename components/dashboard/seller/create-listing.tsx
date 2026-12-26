"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { listPublicCategories, type PublicCategory } from "@/lib/public-categories"
import { createListing } from "@/lib/seller-listings"
import { imageSizeError, ListingImagePicker, maxImageBytes } from "./listing-image-picker"

const field = "w-full min-w-0 rounded-xl border bg-white px-3 py-2.5 text-base font-normal focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60 sm:text-sm"
const label = "grid min-w-0 gap-2 text-sm font-medium"

export function CreateListing() {
  const router = useRouter()
  const [categories, setCategories] = useState<PublicCategory[]>()
  const [categoryError, setCategoryError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [image, setImage] = useState<File>()
  const [error, setError] = useState("")
  const submitting = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    listPublicCategories(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setCategories(items)
      })
      .catch(() => {
        if (!controller.signal.aborted) setCategoryError(true)
      })
    return () => controller.abort()
  }, [attempt])

  function reloadCategories() {
    setCategoryError(false)
    setCategories(undefined)
    setAttempt((value) => value + 1)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || !categories?.length) return
    const form = event.currentTarget
    if (image && image.size > maxImageBytes) {
      setError(imageSizeError)
      return
    }
    const data = new FormData(form)
    const input = {
      title: String(data.get("title")).trim(),
      description: String(data.get("description")).trim(),
      price: Number(data.get("price")),
      condition: String(data.get("condition")).trim(),
      location: String(data.get("location")).trim(),
      categoryId: String(data.get("categoryId")),
    }
    if (!input.title || !input.description || !input.condition || !input.location) {
      setError("Fill in all listing fields. Spaces alone aren’t enough.")
      return
    }

    submitting.current = true
    setSaving(true)
    setError("")
    try {
      await createListing(input, image)
      form.reset()
      setImage(undefined)
      router.push("/dashboard/seller/listings")
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 403) {
        setError("Your account doesn’t have permission to create listings.")
      } else if (cause instanceof ApiError && cause.status === 413) {
        setError(imageSizeError)
      } else if (cause instanceof ApiError && cause.status === 502) {
        setError("Couldn’t upload the image. Please try again.")
      } else if (cause instanceof ApiError && cause.status === 400) {
        setError("Check your listing details and select an active category.")
      } else {
        setError("Couldn’t submit your listing. Please try again.")
      }
    } finally {
      setSaving(false)
      submitting.current = false
    }
  }

  return (
    <section className="min-w-0 rounded-2xl border border-primary/15 bg-white p-4 sm:p-6" aria-labelledby="seller-heading">
      <form onSubmit={submit} onChange={() => setError("")}>
        <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2" disabled={saving}>
          <ListingImagePicker image={image} onChange={setImage} />
          <label className={`${label} sm:col-span-2`}>
            Title
            <input name="title" required maxLength={120} className={field} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Description
            <textarea name="description" rows={4} required maxLength={5000} className={field} />
          </label>
          <label className={label}>
            Price (BDT)
            <input name="price" type="number" inputMode="decimal" min="0.01" step="0.01"
              max={Number.MAX_SAFE_INTEGER / 100} required className={field} />
          </label>
          <label className={label}>
            Condition
            <input name="condition" list="listing-conditions" required maxLength={60} className={field} />
            <datalist id="listing-conditions">
              <option value="Like new" />
              <option value="Good" />
              <option value="Fair" />
            </datalist>
          </label>
          <label className={label}>
            Location
            <input name="location" required maxLength={120} className={field} />
          </label>
          <label className={label}>
            Category
            <select name="categoryId" required disabled={!categories?.length} className={field} defaultValue="">
              <option value="" disabled>Select a category</option>
              {categories?.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          {categoryError ? (
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <p role="alert" className="text-sm text-red-800">Couldn’t load categories.</p>
              <Button type="button" variant="outline" onClick={reloadCategories}>Retry categories</Button>
            </div>
          ) : !categories ? (
            <p role="status" className="text-sm text-muted-foreground sm:col-span-2">Loading categories…</p>
          ) : !categories.length && (
            <p role="status" className="text-sm text-muted-foreground sm:col-span-2">
              No active categories are available. You can submit a listing once an admin activates a category.
            </p>
          )}
          {error && <p role="alert" className="text-sm text-red-800 sm:col-span-2">{error}</p>}
          <Button type="submit" className="h-11 w-full sm:col-span-2" disabled={saving || !categories?.length}>
            {saving ? "Submitting…" : "Submit listing"}
          </Button>
        </fieldset>
      </form>
    </section>
  )
}
