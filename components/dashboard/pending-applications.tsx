"use client"

import { Inbox } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { mutationError, success } from "@/lib/feedback"
import { Details, Dialog } from "./records"
import {
  decideApplication,
  downloadDocument,
  listPendingApplications,
  type PendingApplication,
} from "@/lib/seller-applications"

const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeZone: "Asia/Dhaka",
})

function ApplicationDetails({ application, close, finished }: {
  application: PendingApplication
  close: () => void
  finished: (notice: string) => void
}) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState("")
  const [pending, setPending] = useState<"download" | "approve" | "reject">()
  const [error, setError] = useState("")
  const busy = useRef(false)

  async function run(action: "download" | "approve" | "reject") {
    if (busy.current) return
    if (action === "reject" && !reason.trim()) {
      setError("Enter a rejection reason.")
      return
    }
    busy.current = true
    setPending(action)
    setError("")
    try {
      if (action === "download") {
        await downloadDocument(application.id)
      } else {
        await decideApplication(application.id, action, reason.trim())
        success(action === "approve" ? "Seller application approved." : "Seller application rejected.")
        finished("")
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        finished(mutationError(cause, "This application could no longer be decided. The list has been refreshed."))
      } else {
        const message = (cause instanceof ApiError && cause.details?.message) || "Couldn’t complete the request. Please try again."
        setError(action === "download" ? message : mutationError(cause, message))
      }
    } finally {
      busy.current = false
      setPending(undefined)
    }
  }

  return (
    <Dialog title="Seller application" close={close} busy={!!pending}>
      <Details fields={{
        Applicant: application.name,
        Email: application.email,
        Submitted: dateFormat.format(new Date(application.submittedAt)),
        "Business name": application.businessName ?? "Not provided",
        Description: <span className="whitespace-pre-wrap wrap-anywhere">{application.description ?? "Not provided"}</span>,
        Document: application.documentType ? (
          <Button className="h-auto max-w-full whitespace-normal py-2" variant="outline" disabled={!!pending} onClick={() => run("download")}>
            {pending === "download" ? "Downloading…" : "Download document"}
          </Button>
        ) : "Not provided",
      }} />
      {rejecting ? (
        <form className="mt-4 space-y-3" onSubmit={(event) => { event.preventDefault(); void run("reject") }}>
          <label className="grid gap-2 text-sm font-medium">
            Rejection reason
            <textarea className="rounded-xl border p-3" required maxLength={500} rows={3}
              value={reason} onChange={(event) => setReason(event.target.value)} disabled={!!pending} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="destructive" disabled={!!pending || !reason.trim()}>
              {pending === "reject" ? "Rejecting…" : "Confirm rejection"}
            </Button>
            <Button type="button" variant="outline" disabled={!!pending} onClick={() => {
              setRejecting(false)
              setError("")
            }}>Cancel</Button>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={!!pending} onClick={() => run("approve")}>
            {pending === "approve" ? "Approving…" : "Approve"}
          </Button>
          <Button variant="outline" disabled={!!pending} onClick={() => {
            setError("")
            setRejecting(true)
          }}>Reject</Button>
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
    </Dialog>
  )
}

export function PendingApplications() {
  const [applications, setApplications] = useState<PendingApplication[]>()
  const [selected, setSelected] = useState<PendingApplication>()
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    listPendingApplications(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setApplications(items)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Couldn’t load pending applications.")
      })
    return () => controller.abort()
  }, [revision])

  function refresh() {
    setError("")
    setApplications(undefined)
    setRevision((current) => current + 1)
  }

  function detailsButton(application: PendingApplication) {
    return (
      <Button
        className="h-11 w-full px-4 md:w-auto"
        variant="outline"
        onClick={() => setSelected(application)}
        aria-label={`Review ${application.name}’s application`}
      >
        Details
      </Button>
    )
  }

  return (
    <section className="space-y-4" aria-labelledby="pending-heading">
      <div className="flex items-center gap-3">
        <h2 id="pending-heading" className="text-lg font-semibold tracking-tight">Pending review</h2>
        {applications && (
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
            {applications.length}
          </span>
        )}
      </div>
      <div role="status" className="wrap-anywhere font-medium text-primary">
        {notice}
        {!applications && !error && <p className="text-muted-foreground">Loading applications…</p>}
        {applications?.length === 0 && (
          <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border bg-primary/5 p-8 text-center">
            <Inbox aria-hidden="true" className="size-7" />
            <p className="text-foreground">No pending applications.</p>
          </div>
        )}
      </div>
      {error && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border p-4">
          <p role="alert" className="text-sm text-red-800">{error}</p>
          <Button variant="outline" className="h-11" onClick={refresh}>Refresh list</Button>
        </div>
      )}
      {applications && applications.length > 0 && (
        <>
          <div className="hidden overflow-hidden rounded-2xl border md:block">
            <table aria-labelledby="pending-heading" className="w-full table-fixed text-left text-sm">
              <thead className="bg-primary/5 text-muted-foreground">
                <tr className="*:px-4 *:py-4 *:font-medium">
                  <th scope="col" className="w-1/4">Applicant</th>
                  <th scope="col">Email</th>
                  <th scope="col" className="w-36">Submitted</th>
                  <th scope="col" className="w-40 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {applications.map((application) => (
                  <tr key={application.id} className="*:px-4 *:py-5">
                    <th scope="row" className="wrap-anywhere font-semibold">{application.name}</th>
                    <td className="wrap-anywhere text-muted-foreground">{application.email}</td>
                    <td className="text-muted-foreground">{dateFormat.format(new Date(application.submittedAt))}</td>
                    <td className="text-right">{detailsButton(application)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden">
            {applications.map((application) => (
              <li key={application.id} className="space-y-4 rounded-2xl border p-5 wrap-anywhere">
                <div>
                  <h3 className="font-semibold">{application.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{application.email}</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Submitted {dateFormat.format(new Date(application.submittedAt))}
                </p>
                {detailsButton(application)}
              </li>
            ))}
          </ul>
        </>
      )}
      {selected && (
        <ApplicationDetails application={selected} close={() => setSelected(undefined)} finished={(message) => {
          setSelected(undefined)
          setNotice(message)
          refresh()
        }} />
      )}
    </section>
  )
}
