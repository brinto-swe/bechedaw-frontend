"use client"

import { Plus } from "lucide-react"
import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import type { Category } from "@/lib/admin-demo"
import { useDemo } from "./demo-state"
import { Dialog, fieldClass, panelClass } from "./records"

export function Categories() {
  const { items, groups, setGroups } = useDemo()
  const [draft, setDraft] = useState<Category>()
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  function close() {
    setDraft(undefined)
    setError("")
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft) return
    const form = new FormData(event.currentTarget)
    const name = String(form.get("name")).trim()
    const description = String(form.get("description")).trim()
    if (!name) return setError("Enter a category name.")
    if (groups.some((group) => group.id !== draft.id && group.name.toLowerCase() === name.toLowerCase())) {
      return setError("That category already exists.")
    }
    const category = { id: draft.id || crypto.randomUUID(), name, description }
    setGroups((current) => draft.id
      ? current.map((group) => group.id === draft.id ? category : group)
      : [...current, category])
    setNotice(`${name} · ${draft.id ? "Updated" : "Created"} in demo`)
    close()
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{groups.length} categories</p>
        <Button className="h-11 px-4" onClick={() => setDraft({ id: "", name: "", description: "" })}>
          <Plus aria-hidden="true" /> Create category (demo)
        </Button>
      </div>
      {notice && <p role="status" className="wrap-anywhere text-sm font-medium text-primary">{notice}</p>}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <li key={group.id} className={`${panelClass} flex flex-col gap-3 wrap-anywhere`}>
            <h2 className="font-semibold">{group.name}</h2>
            <p className="flex-1 text-sm text-muted-foreground">{group.description}</p>
            <div className="flex items-center justify-between gap-3 border-t pt-3">
              <span className="text-sm">{items.filter((item) => item.category === group.id).length} listings</span>
              <Button className="h-10" variant="outline" onClick={() => setDraft(group)}
                aria-label={`Edit ${group.name} (demo)`}>Edit (demo)</Button>
            </div>
          </li>
        ))}
      </ul>
      {draft && (
        <Dialog title={draft.id ? "Edit category" : "Create category"} close={close}>
          <form className="space-y-4" onSubmit={save} onChange={() => setError("")}>
            <label className="block space-y-2 text-sm font-medium">
              <span>Category name</span>
              <input name="name" className={fieldClass} defaultValue={draft.name} maxLength={60} required />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              <span>Description</span>
              <textarea name="description" className={`${fieldClass} h-24 py-3`} defaultValue={draft.description} maxLength={200} />
            </label>
            {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
            <Button className="h-11 px-4" type="submit">{draft.id ? "Save changes" : "Create"} (demo)</Button>
          </form>
        </Dialog>
      )}
    </section>
  )
}
