"use client"

import { Plus } from "lucide-react"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { createCategory, listCategories, updateCategory, type Category } from "@/lib/admin-categories"
import { ApiError } from "@/lib/api-request"
import { Dialog, fieldClass, panelClass, Status } from "../records"
import { ImagePicker } from "../image-picker"
import { CategoryImage } from "@/components/listings/category-image"

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    if (error.status === 403) return "You don’t have permission to manage categories."
    if (error.status === 409) return "This category name or slug is already in use. Choose another name."
    if ([400, 413, 502].includes(error.status)) return error.details?.message ?? fallback
  }
  return fallback
}

export function Categories() {
  const [categories, setCategories] = useState<Category[]>()
  const [revision, setRevision] = useState(0)
  const [draft, setDraft] = useState<Category>()
  const [image, setImage] = useState<File>()
  const [removeImage, setRemoveImage] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [saveError, setSaveError] = useState("")
  const [notice, setNotice] = useState("")
  const [saving, setSaving] = useState(false)
  const inFlight = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    listCategories(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setCategories(items)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(errorMessage(error, "Couldn’t load categories."))
      })
    return () => controller.abort()
  }, [revision])

  function refresh() {
    setCategories(undefined)
    setLoadError("")
    setRevision((value) => value + 1)
  }

  function close() {
    setDraft(undefined)
    setImage(undefined)
    setSaveError("")
  }

  async function save(action: () => Promise<Category>, success: string) {
    if (inFlight.current) return
    inFlight.current = true
    setSaving(true)
    setNotice("")
    setSaveError("")
    try {
      const category = await action()
      close()
      setNotice(`${category.name} ${success}.`)
      refresh()
    } catch (error) {
      setSaveError(errorMessage(error, "Couldn’t save the category. Please try again."))
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft) return
    const form = new FormData(event.currentTarget)
    const input = {
      name: String(form.get("name")).trim(),
      description: String(form.get("description")).trim(),
      active: form.has("active"),
    }
    if (!input.name) return setSaveError("Enter a category name.")
    if (draft.id) {
      void save(() => updateCategory(draft.id, { ...input, ...(removeImage && !image && { removeImage: true }) }, image), "updated")
    } else {
      void save(() => createCategory(input, image), "created")
    }
  }

  function open(category: Category) {
    setSaveError("")
    setImage(undefined)
    setRemoveImage(false)
    setDraft(category)
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {categories && (
          <p className="text-sm text-muted-foreground">
            {categories.length} {categories.length === 1 ? "category" : "categories"}
          </p>
        )}
        <Button className="h-11 px-4" disabled={saving || !categories}
          onClick={() => open({ id: "", name: "", description: "", active: true, slug: "" })}>
          <Plus aria-hidden="true" /> Create category
        </Button>
      </div>
      {notice && <p role="status" className="wrap-anywhere text-sm font-medium text-primary">{notice}</p>}
      {!draft && saveError && <p role="alert" className="text-sm text-red-800">{saveError}</p>}
      {loadError ? (
        <div className={`${panelClass} flex flex-wrap items-center gap-3`}>
          <p role="alert" className="text-sm text-red-800">{loadError}</p>
          <Button variant="outline" className="h-10" onClick={refresh}>Retry</Button>
        </div>
      ) : !categories ? (
        <p role="status" className="text-sm text-muted-foreground">Loading categories…</p>
      ) : categories.length === 0 ? (
        <p className={`${panelClass} text-center`}>No categories yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id} className={`${panelClass} flex flex-col gap-3 wrap-anywhere`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="size-11 shrink-0"><CategoryImage {...category} /></span>
                  <h2 className="font-semibold">{category.name}</h2>
                </div>
                <Status value={category.active ? "Active" : "Inactive"} />
              </div>
              <p className="text-xs text-muted-foreground">{category.slug}</p>
              <p className="flex-1 text-sm text-muted-foreground">{category.description}</p>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                <Button className="h-10" variant="outline" disabled={saving} onClick={() => open(category)}
                  aria-label={`Edit ${category.name}`}>Edit</Button>
                <Button className="h-10" variant="outline" disabled={saving}
                  aria-label={`${category.active ? "Deactivate" : "Activate"} ${category.name}`}
                  onClick={() => save(
                    () => updateCategory(category.id, { active: !category.active }),
                    category.active ? "deactivated" : "activated",
                  )}>
                  {category.active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {draft && (
        <Dialog title={draft.id ? "Edit category" : "Create category"} close={close} busy={saving}>
          <form onSubmit={submit} onChange={() => setSaveError("")}>
            <fieldset className="space-y-4" disabled={saving}>
              <label className="block space-y-2 text-sm font-medium">
                <span>Category name</span>
                <input name="name" className={fieldClass} defaultValue={draft.name} maxLength={60} required />
              </label>
              <label className="block space-y-2 text-sm font-medium">
                <span>Slug</span>
                <input readOnly className={`${fieldClass} bg-muted text-muted-foreground`}
                  value={draft.slug} placeholder="Generated on creation" />
              </label>
              <label className="block space-y-2 text-sm font-medium">
                <span>Description</span>
                <textarea name="description" className={`${fieldClass} h-24 py-3`} defaultValue={draft.description} maxLength={200} />
              </label>
              {draft.imageUrl && !image && (
                <div className="flex items-center gap-3">
                  {!removeImage && <span className="size-16"><CategoryImage {...draft} /></span>}
                  <Button type="button" variant="outline" onClick={() => setRemoveImage(!removeImage)}>
                    {removeImage ? "Keep current image" : "Remove current image"}
                  </Button>
                </div>
              )}
              <ImagePicker label="Category image (optional)" image={image} onChange={setImage} />
              <label className="flex items-center gap-3 text-sm font-medium">
                <input type="checkbox" name="active" className="size-5 accent-primary" defaultChecked={draft.active} />
                Active
              </label>
              {saveError && <p role="alert" className="text-sm text-red-800">{saveError}</p>}
              <Button className="h-11 px-4" type="submit" disabled={saving}>
                {saving ? "Saving…" : draft.id ? "Save changes" : "Create"}
              </Button>
            </fieldset>
          </form>
        </Dialog>
      )}
    </section>
  )
}
