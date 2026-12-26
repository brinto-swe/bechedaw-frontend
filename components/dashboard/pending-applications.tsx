"use client"

import { Check, Inbox } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  approveApplication,
  listPendingApplications,
  type PendingApplication,
} from "@/lib/seller-applications"

const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeZone: "Asia/Dhaka",
})

export function PendingApplications() {
  const [applications, setApplications] = useState<PendingApplication[]>()
  const [approving, setApproving] = useState<string>()
  const approvalPending = useRef(false)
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

  async function approve(application: PendingApplication) {
    if (approvalPending.current) return
    approvalPending.current = true
    setApproving(application.id)
    setNotice("")
    setError("")
    try {
      await approveApplication(application.id)
      setNotice(`Approved ${application.name}’s seller application.`)
      refresh()
    } catch {
      setError("Couldn’t confirm approval. Refresh the list to check the application’s status.")
    } finally {
      approvalPending.current = false
      setApproving(undefined)
    }
  }

  function approvalButton(application: PendingApplication) {
    const pending = approving === application.id
    return (
      <Button
        className="h-11 w-full px-4 md:w-auto"
        disabled={!!approving || !!error}
        onClick={() => approve(application)}
        aria-label={`${pending ? "Approving" : "Approve"} ${application.name}’s application`}
      >
        <Check aria-hidden="true" />
        {pending ? "Approving…" : "Approve"}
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
                    <td className="text-right">{approvalButton(application)}</td>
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
                {approvalButton(application)}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
