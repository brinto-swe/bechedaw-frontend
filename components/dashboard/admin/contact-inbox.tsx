"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { request } from "@/lib/api-request"
import { mutationError, success } from "@/lib/feedback"
import { Details, Dialog, panelClass, RecordTable } from "../records"
import { LoadState, useResource } from "./resource"

type Message = {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: string
  resolved: boolean
}
type Inbox = { items: Message[]; page: number; limit: number; total: number }
const path = "/api/admin/contact"
const date = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" })

export function ContactInbox() {
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Message>()
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState("")
  const { data, error, retry } = useResource<Inbox>(`${path}?page=${page}&limit=20`, 0, "contact messages")
  const pages = data ? Math.ceil(data.total / data.limit) : 0

  async function changeStatus() {
    if (!selected || busy) return
    setBusy(true)
    setFailure("")
    try {
      await request(`${path}/${selected.id}`, "PATCH", undefined, { resolved: !selected.resolved })
      success(selected.resolved ? "Message reopened." : "Message resolved.")
      setSelected(undefined)
      retry()
    } catch (cause) {
      setFailure(mutationError(cause, "Couldn’t update this message. Please try again."))
    } finally {
      setBusy(false)
    }
  }

  if (!data) return <LoadState error={error} retry={retry} />
  if (!data.total) return <p className={panelClass}>No contact messages yet.</p>
  return (
    <section className="space-y-4">
      <RecordTable rows={data.items.map((item) => ({ ...item, status: item.resolved ? "Resolved" : "Pending" }))}
        title={(row) => row.subject} onSelect={(row) => { setFailure(""); setSelected(row) }}
        columns={[
          { label: "Subject", value: (row) => row.subject },
          { label: "From", value: (row) => row.name },
          { label: "Received", value: (row) => date.format(new Date(row.createdAt)) },
        ]} />
      {pages > 1 && (
        <nav className="flex flex-wrap items-center justify-between gap-2" aria-label="Inbox pages">
          <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </nav>
      )}
      {selected && (
        <Dialog title={selected.subject} busy={busy} close={() => setSelected(undefined)}>
          <Details fields={{ From: selected.name, Email: selected.email, Received: date.format(new Date(selected.createdAt)) }} />
          <p className="my-5 whitespace-pre-wrap wrap-anywhere">{selected.message}</p>
          {failure && <p role="alert" className="mb-3 text-destructive">{failure}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <a className="font-medium text-primary underline" href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent("Re: " + selected.subject)}`}>Reply by email</a>
            <Button disabled={busy} onClick={changeStatus}>{selected.resolved ? "Reopen" : "Mark resolved"}</Button>
          </div>
        </Dialog>
      )}
    </section>
  )
}
