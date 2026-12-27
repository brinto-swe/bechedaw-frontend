"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { SellerLoadState, useSellerRequest } from "./resource"
import { formatPrice } from "@/lib/public-listings"
import { Details, Dialog, panelClass, RecordTable, Status } from "../records"
import { sellerRoot } from "./seller-navigation"
import { OrderFulfillment } from "../order-fulfillment"
import { fulfillmentLabel, type Fulfillment } from "@/lib/order-fulfillment"

type SellerOrder = Fulfillment & {
  id: string
  listingId: string
  listingTitle: string
  price: number
  status: string
  paymentStatus: string
  createdAt: string
  updatedAt: string
}

export type OrdersPage = { items: SellerOrder[]; page: number; limit: number; total: number }

const ordersPath = "/api/seller/orders"
export const orderDate = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" })
const label = (value: string) => value[0].toUpperCase() + value.slice(1)

function OrderDetails({ id, close, refreshList }: { id: string; close: () => void; refreshList: () => void }) {
  const { data, error, retry } = useSellerRequest<SellerOrder>(`${ordersPath}/${encodeURIComponent(id)}`)
  return (
    <Dialog title="Order details" close={close}>
      {data ? (
        <>
          <Details fields={{
            Item: data.listingTitle,
            "Order ID": data.id,
            "Listing ID": data.listingId,
            Amount: formatPrice(data.price),
            "Order status": <Status value={label(data.status)} />,
            "Payment status": <Status value={label(data.paymentStatus)} />,
            "Order date": orderDate.format(new Date(data.createdAt)),
            Updated: orderDate.format(new Date(data.updatedAt)),
          }} />
          <OrderFulfillment order={data} role="seller" onRefresh={() => {
            retry()
            refreshList()
          }} />
        </>
      ) : <SellerLoadState resource="order details" error={error} retry={retry} />}
    </Dialog>
  )
}

export function Orders() {
  const router = useRouter()
  const selected = useSearchParams().get("order")
  const showOrder = (id: string) => router.replace(`${sellerRoot}/orders?order=${encodeURIComponent(id)}`, { scroll: false })
  const [page, setPage] = useState(1)
  const { data, error, retry } = useSellerRequest<OrdersPage>(`${ordersPath}?page=${page}&limit=10`)
  return (
    <>
      {data ? <OrdersList data={data} page={page} setPage={setPage} showOrder={showOrder} /> :
        <div className={panelClass}><SellerLoadState resource="orders" error={error} retry={retry} /></div>}
      {selected && (
        <OrderDetails key={selected} id={selected} refreshList={retry}
          close={() => router.replace(`${sellerRoot}/orders`, { scroll: false })} />
      )}
    </>
  )
}

function OrdersList({ data, page, setPage, showOrder }: {
  data: OrdersPage
  page: number
  setPage: (page: number) => void
  showOrder: (id: string) => void
}) {
  const pages = Math.ceil(data.total / data.limit)
  return (
    <section className="space-y-4" aria-labelledby="seller-heading">
      <p role="status" className="text-sm text-muted-foreground">{data.total} paid order{data.total === 1 ? "" : "s"}</p>
      {data.items.length ? (
        <RecordTable
          rows={data.items.map((order) => ({ ...order, status: fulfillmentLabel(order.fulfillmentStatus) }))}
          title={(order) => order.id}
          onSelect={(order) => showOrder(order.id)}
          columns={[
            { label: "Item", value: (order) => order.listingTitle },
            { label: "Order", value: (order) => order.id },
            { label: "Date", value: (order) => orderDate.format(new Date(order.createdAt)) },
            { label: "Amount", value: (order) => formatPrice(order.price) },
            { label: "Payment", value: (order) => <Status value={label(order.paymentStatus)} /> },
          ]}
        />
      ) : (
        <p className={panelClass}>{data.total ? "No orders on this page." : "You haven’t received any paid orders yet."}</p>
      )}
      {(pages > 1 || page > 1) && (
        <nav aria-label="Orders pagination" className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-sm">Page {data.page} of {pages}</span>
          <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </nav>
      )}
    </section>
  )
}
