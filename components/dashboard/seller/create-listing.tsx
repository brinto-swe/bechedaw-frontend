"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { mutationError, success } from "@/lib/feedback"
import { listPublicCategories, type PublicCategory } from "@/lib/public-categories"
import { createListing, updateListing, type SellerListing } from "@/lib/seller-listings"
import { ListingImage } from "@/components/listings/listing-image"
import { imageSizeError, ImagePicker, maxImageBytes } from "../image-picker"

const field = "w-full min-w-0 rounded-xl border bg-white px-3 py-2.5 text-base font-normal focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60 sm:text-sm"
const label = "grid min-w-0 gap-2 text-sm font-medium"

export function CreateListing({ listing }: { listing?: SellerListing }) {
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
      if (listing) await updateListing(listing.id, input)
      else await createListing(input, image)
      success(listing ? "Listing updated." : "Listing submitted for review.")
      form.reset()
      setImage(undefined)
      router.push("/dashboard/seller/listings")
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setError(mutationError(cause, cause.details?.message ?? "This listing can’t be changed right now."))
      } else if (cause instanceof ApiError && cause.status === 404) {
        setError(mutationError(cause, "This listing is no longer available."))
      } else if (cause instanceof ApiError && cause.status === 403) {
        setError(mutationError(cause, "Your account doesn’t have permission to manage listings."))
      } else if (cause instanceof ApiError && cause.status === 413) {
        setError(imageSizeError)
      } else if (cause instanceof ApiError && cause.status === 502) {
        setError(mutationError(cause, "Couldn’t upload the image. Please try again."))
      } else if (cause instanceof ApiError && cause.status === 400) {
        setError("Check your listing details and select an active category.")
      } else {
        setError(mutationError(cause, "Couldn’t save your listing. Please try again."))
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
          {listing ? (
            <div className="flex items-center gap-3 sm:col-span-2">
              <ListingImage src={listing.imageUrl} alt={listing.title} thumbnail />
              <p className="text-sm text-muted-foreground">Your current image stays. Changes go back for review and close unpaid orders.</p>
            </div>
          ) : <ImagePicker image={image} onChange={setImage} />}
          <label className={`${label} sm:col-span-2`}>
            Title
            <input name="title" defaultValue={listing?.title} required maxLength={120} className={field} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Description
            <textarea name="description" defaultValue={listing?.description} rows={4} required maxLength={5000} className={field} />
          </label>
          <label className={label}>
            Price (BDT)
            <input name="price" type="number" inputMode="decimal" min="0.01" step="0.01"
              defaultValue={listing?.price} max={Number.MAX_SAFE_INTEGER / 100} required className={field} />
          </label>
          <label className={label}>
            Condition
            <input name="condition" defaultValue={listing?.condition} list="listing-conditions" required maxLength={60} className={field} />
            <datalist id="listing-conditions">
              <option value="Like new" />
              <option value="Good" />
              <option value="Fair" />
            </datalist>
          </label>
          <label className={label}>
            Location
            <input name="location" defaultValue={listing?.location} required maxLength={120} className={field} />
          </label>
          <label className={label}>
            Category
            <select name="categoryId" required disabled={!categories?.length} className={field} defaultValue={listing?.categoryId ?? ""}>
              <option value="" disabled>Select a category</option>
              {listing && !categories?.some(({ id }) => id === listing.categoryId) && (
                <option value={listing.categoryId} disabled>{categories ? "Inactive category — select another" : "Loading category…"}</option>
              )}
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
            {saving ? "Saving…" : listing ? "Save changes" : "Submit listing"}
          </Button>
          {listing && <Link className="text-center text-sm font-medium text-primary underline sm:col-span-2"
            href="/dashboard/seller/listings">Back to My listings</Link>}
        </fieldset>
      </form>
    </section>
  )
}
