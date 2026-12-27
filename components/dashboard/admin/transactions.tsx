"use client"

import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/public-listings"
import { Details, Dialog, Filter, panelClass, RecordTable, Status } from "../records"
import { LoadState, useResource } from "./resource"

export type Order = {
  id: string
  listingTitle: string
  price: number
  status: string
  paymentStatus: string
  createdAt: string
  updatedAt: string
}

type Payment = {
  transactionId: string
  orderId: string
  price: number
  status: string
  startedAt: string
  verified: boolean
  verifiedAt: string | null
}

type Transaction = Order | Payment
type TransactionsPage = { items: Transaction[]; page: number; limit: number; total: number }

const orderStatuses = ["Pending", "Paid", "Superseded"]
const attemptStatuses = ["Initializing", "Ready", "Reconciliation", "Rejected", "Released", "Paid"]
const timestamp = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka",
})
export const formatTime = (value: string) => timestamp.format(new Date(value))
const label = (value: string) => value[0].toUpperCase() + value.slice(1)

function verification(payment: Payment) {
  if (payment.verified !== true) return "Unverified"
  return (
    <div className="space-y-1">
      <span className="font-medium text-primary">Verified</span>
      {payment.verifiedAt && <p>{formatTime(payment.verifiedAt)}</p>}
    </div>
  )
}

function TransactionDetails({ path, id, close }: { path: string; id: string; close: () => void }) {
  const payment = path === "/api/admin/payments"
  const name = payment ? "Payment" : "Order"
  const { data, error, errorStatus, retry } = useResource<Transaction>(
    `${path}/${encodeURIComponent(id)}`, 0, `${name.toLowerCase()} details`,
  )

  return (
    <Dialog title={`${name} details`} close={close}>
      {errorStatus === 404 ? <p role="alert">{name} not found.</p> : !data ? (
        <LoadState error={error} retry={retry} />
      ) : (
        <Details fields={{
          ...("transactionId" in data ? {
            "Transaction ID": data.transactionId,
            "Order reference": data.orderId,
            "Attempt status": <Status value={label(data.status)} />,
            Started: formatTime(data.startedAt),
            Verification: verification(data),
          } : {
            "Order ID": data.id,
            Listing: data.listingTitle,
            "Order status": <Status value={label(data.status)} />,
            "Payment status": <Status value={label(data.paymentStatus)} />,
            Created: formatTime(data.createdAt),
            Updated: formatTime(data.updatedAt),
          }),
          Amount: formatPrice(data.price),
        }} />
      )}
    </Dialog>
  )
}

export function Transactions({ payments = false }: { payments?: boolean }) {
  const requested = useSearchParams().get("status")?.toLowerCase()
  const statuses = payments ? attemptStatuses : orderStatuses
  const [status, setStatus] = useState(statuses.find((option) => option.toLowerCase() === requested) ?? "")
  const [paymentStatus, setPaymentStatus] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string>()
  const resource = payments ? "payments" : "orders"
  const path = `/api/admin/${resource}`
  const query = new URLSearchParams({ page: String(page), limit: "20" })
  if (status) query.set("status", status.toLowerCase())
  if (!payments && paymentStatus) query.set("paymentStatus", paymentStatus.toLowerCase())
  const { data, error, retry } = useResource<TransactionsPage>(`${path}?${query}`, 0, resource)
  const pages = data ? Math.ceil(data.total / data.limit) : 0
  const rows = data?.items.map((row) => ({
    ...row,
    id: "transactionId" in row ? row.transactionId : row.id,
    status: label(row.status),
  }))

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Filter label={payments ? "Attempt status" : "Order status"} value={status} options={statuses}
          allLabel={payments ? "All attempt statuses" : "All order statuses"}
          change={(value) => { setStatus(value); setPage(1) }} />
        {!payments && (
          <Filter label="Payment status" value={paymentStatus} options={["Unpaid", "Paid"]}
            allLabel="All payment statuses" change={(value) => { setPaymentStatus(value); setPage(1) }} />
        )}
        {data && <p role="status" className="text-sm text-muted-foreground sm:ml-auto">{data.total} total</p>}
      </div>
      {!rows ? (
        <div className={panelClass}><LoadState error={error} retry={retry} /></div>
      ) : !rows.length ? (
        <p className={panelClass}>No {resource} found.</p>
      ) : (
        <RecordTable rows={rows} title={(row) => row.id} onSelect={(row) => setSelected(row.id)}
          columns={[
            { label: payments ? "Transaction" : "Order", value: (row) => row.id },
            { label: payments ? "Order reference" : "Listing", value: (row) => "orderId" in row ? row.orderId : row.listingTitle },
            { label: "Amount", value: (row) => formatPrice(row.price) },
            { label: payments ? "Verification" : "Payment", value: (row) =>
              "transactionId" in row ? verification(row) : <Status value={label(row.paymentStatus)} /> },
            { label: payments ? "Started" : "Created", value: (row) => formatTime("startedAt" in row ? row.startedAt : row.createdAt) },
          ]}
        />
      )}
      {data && (pages > 1 || page > 1) && (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm">Page {data.page} of {pages}</span>
          <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </nav>
      )}
      {selected && <TransactionDetails path={path} id={selected} close={() => setSelected(undefined)} />}
    </section>
  )
}
