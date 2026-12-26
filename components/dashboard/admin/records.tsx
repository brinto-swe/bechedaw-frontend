"use client"

import { Search, X } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"

export const fieldClass = "h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
export const panelClass = "min-w-0 rounded-2xl border bg-white p-5"

const colors: Record<string, string> = {
  Active: "bg-primary/10 text-primary",
  Approved: "bg-primary/10 text-primary",
  Paid: "bg-primary/10 text-primary",
  Published: "bg-primary/10 text-primary",
  Resolved: "bg-primary/10 text-primary",
  Delivered: "bg-primary/10 text-primary",
  Pending: "bg-amber-50 text-amber-800",
  Rejected: "bg-red-50 text-red-800",
  Suspended: "bg-red-50 text-red-800",
  Failed: "bg-red-50 text-red-800",
  Cancelled: "bg-red-50 text-red-800",
}

export function Status({ value }: { value: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${colors[value] ?? "bg-muted text-foreground"}`}>
      {value}
    </span>
  )
}

export function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="detail-heading"
      onCancel={close}
      className="m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-5 text-foreground shadow-xl backdrop:bg-black/35 sm:p-7"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="detail-heading" className="wrap-anywhere text-xl font-semibold tracking-tight">{title}</h2>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={close}>
          <X aria-hidden="true" />
        </Button>
      </div>
      {children}
    </dialog>
  )
}

export type Fields = Record<string, ReactNode>

export function Details({ fields }: { fields: Fields }) {
  return (
    <dl className="divide-y text-sm">
      {Object.entries(fields).map(([label, value]) => (
        <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 py-3">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="wrap-anywhere font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

type RecordRow = { id: string; status: string; role?: string }
type Column<T> = { label: string; value: (row: T) => ReactNode }

function Filter({ label, value, options, change }: {
  label: string
  value: string
  options: string[]
  change: (value: string) => void
}) {
  return (
    <select aria-label={label} value={value} onChange={(event) => change(event.target.value)}
      className={`${fieldClass} sm:w-auto`}>
      <option value="">{label === "Role" ? "All roles" : "All statuses"}</option>
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  )
}

export function Records<T extends RecordRow>({
  rows, columns, search, roles, details, title, actions, notice, actionLabel = "Details",
}: {
  rows: T[]
  columns: Column<T>[]
  search?: (row: T) => string
  roles?: boolean
  details: (row: T) => Fields
  title: (row: T) => string
  actions?: (row: T, close: () => void) => ReactNode
  notice?: string
  actionLabel?: string
}) {
  const query = useSearchParams()
  const [term, setTerm] = useState("")
  const [role, setRole] = useState("")
  const [status, setStatus] = useState(query.get("status") ?? "")
  const [selected, setSelected] = useState<string>()
  const current = rows.find((row) => row.id === selected)
  const filtered = rows.filter((row) =>
    (!role || row.role === role) && (!status || row.status === status) &&
    (!search || search(row).toLowerCase().includes(term.trim().toLowerCase()))
  )
  const statuses = Array.from(new Set(rows.map((row) => row.status)))
  if (status && !statuses.includes(status)) statuses.push(status)

  function openButton(row: T) {
    return (
      <Button variant="outline" className="h-10 w-full px-3 md:w-auto"
        aria-label={`${actionLabel} for ${title(row)}`} onClick={() => setSelected(row.id)}>
        {actionLabel}
      </Button>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {search && (
          <div className="relative w-full sm:max-w-xs">
            <Search aria-hidden="true" className="absolute top-3.5 left-3 size-4 text-muted-foreground" />
            <input type="search" aria-label="Search by name or email" placeholder="Search by name or email"
              value={term} onChange={(event) => setTerm(event.target.value)} className={`${fieldClass} pl-9`} />
          </div>
        )}
        {roles && <Filter label="Role" value={role} options={["Buyer", "Seller", "Admin"]} change={setRole} />}
        <Filter label="Status" value={status} options={statuses} change={setStatus} />
        <span role="status" className="text-sm text-muted-foreground sm:ml-auto">{filtered.length} of {rows.length} records</span>
      </div>
      {notice && <p role="status" className="wrap-anywhere text-sm font-medium text-primary">{notice}</p>}
      {!filtered.length ? (
        <div className={`${panelClass} text-center`}>
          <p>No matching records.</p>
          <Button variant="link" onClick={() => { setTerm(""); setRole(""); setStatus("") }}>Clear filters</Button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border bg-white md:block">
            <table className="w-full table-fixed text-left text-sm wrap-anywhere">
              <thead className="bg-primary/5 text-muted-foreground">
                <tr className="*:px-3 *:py-4 *:font-medium">
                  {columns.map(({ label }) => <th key={label} scope="col">{label}</th>)}
                  <th scope="col" className="w-28">Status</th>
                  <th scope="col" className="w-28 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((row) => (
                  <tr key={row.id} className="*:px-3 *:py-4">
                    {columns.map(({ label, value }, index) => index === 0
                      ? <th key={label} scope="row" className="font-semibold">{value(row)}</th>
                      : <td key={label}>{value(row)}</td>)}
                    <td><Status value={row.status} /></td>
                    <td className="text-right">{openButton(row)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden">
            {filtered.map((row) => (
              <li key={row.id} className={panelClass}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="wrap-anywhere font-semibold">{columns[0].value(row)}</h2>
                  <Status value={row.status} />
                </div>
                <Details fields={Object.fromEntries(columns.slice(1).map(({ label, value }) => [label, value(row)]))} />
                <div className="mt-2">{openButton(row)}</div>
              </li>
            ))}
          </ul>
        </>
      )}
      {current && (
        <Dialog title={title(current)} close={() => setSelected(undefined)}>
          <Details fields={{ ...details(current), Status: <Status value={current.status} /> }} />
          {actions?.(current, () => setSelected(undefined))}
        </Dialog>
      )}
    </section>
  )
}
