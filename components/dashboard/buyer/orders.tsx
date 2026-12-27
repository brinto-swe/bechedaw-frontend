"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { getOrder, getOrders, ordersRoot, type BuyerOrder, type BuyerOrderDetail, type BuyerOrdersPage } from "@/lib/buyer-orders"
import { formatPrice } from "@/lib/public-listings"
import { Details, Status } from "../records"
import { OrderFulfillment } from "../order-fulfillment"
import { fulfillmentLabel } from "@/lib/order-fulfillment"
import { CheckoutForm } from "./checkout-form"
import { reportCheckout } from "./checkout-feedback"
import { OrderReview } from "./order-review"

const date = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" })
const label = (value: string) => value[0].toUpperCase() + value.slice(1)

function OrderSummary({ order, detail = false }: { order: BuyerOrder; detail?: boolean }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="min-w-0 flex-1 font-semibold wrap-anywhere">{order.listingTitle}</h2>
        <p className="font-semibold text-primary">{formatPrice(order.price)}</p>
      </div>
      <Details fields={{
        "Order status": <Status value={label(order.status)} />,
        "Payment status": <Status value={label(order.paymentStatus)} />,
        ...(!detail && order.fulfillmentStatus && { Fulfillment: <Status value={fulfillmentLabel(order.fulfillmentStatus)} /> }),
        "Order date": date.format(new Date(order.createdAt)),
      }} />
    </>
  )
}

export function BuyerOrders({ id, recent = false }: { id?: string; recent?: boolean }) {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<BuyerOrderDetail | BuyerOrdersPage>()
  const [error, setError] = useState<number>()
  const [attempt, setAttempt] = useState(0)
  const reload = () => setAttempt((value) => value + 1)

  useEffect(() => {
    function onReturn(event: PageTransitionEvent) {
      if (event.persisted) reload()
    }
    window.addEventListener("pageshow", onReturn)
    return () => window.removeEventListener("pageshow", onReturn)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setData(undefined)
    setError(undefined)
    const result = id ? getOrder(id, controller.signal) : getOrders(page, controller.signal, recent ? 3 : 10)
    result.then((value) => {
      if (controller.signal.aborted) return
      if ("listingTitle" in value) reportCheckout(value)
      setData(value)
    }).catch((cause) => {
      if (!controller.signal.aborted) setError(cause instanceof ApiError ? cause.status : 0)
    })
    return () => controller.abort()
  }, [page, id, attempt, recent])

  const list = data && "items" in data ? data : undefined
  const pages = list ? Math.ceil(list.total / list.limit) : 0
  const card = "space-y-3 rounded-xl border border-primary/15 bg-white p-4 sm:p-6"

  return (
    <section className="space-y-4">
      {recent && <h2 className="text-lg font-semibold">Recent orders</h2>}
      {id && <Link className="font-medium text-primary hover:underline" href={ordersRoot}>Back to My Orders</Link>}
      {error === 404 || error === 400 && id ? (
        <p role="alert" className={card}>Order not found.</p>
      ) : error === 401 ? (
        <p role="status">Redirecting to login…</p>
      ) : error !== undefined ? (
        <div className={card}>
          <p role="alert">{error === 403 ? "You don’t have access to these orders." : "Couldn’t load your orders."}</p>
          <Button variant="outline" onClick={reload}>Retry</Button>
        </div>
      ) : !data ? (
        <p role="status">Loading {id ? "order" : "orders"}…</p>
      ) : list ? (
        <>
          {!recent && <p role="status" className="text-sm text-muted-foreground">{list.total} total</p>}
          {list.items.length === 0 ? (
            <div className={card}>
              <p>{list.total ? "No orders on this page." : "You haven’t placed any orders yet."}</p>
              <Link href="/browse" className="font-medium text-primary underline">Browse listings</Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {list.items.map((order) => (
                <li key={order.id} className={card}>
                  {recent ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="min-w-0 flex-1 font-semibold wrap-anywhere">{order.listingTitle}</h3>
                      <span className="font-semibold text-primary">{formatPrice(order.price)}</span>
                      <div className="flex w-full flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        {date.format(new Date(order.createdAt))}
                        <Status value={label(order.paymentStatus)} />
                        {order.fulfillmentStatus && <Status value={fulfillmentLabel(order.fulfillmentStatus)} />}
                      </div>
                    </div>
                  ) : <OrderSummary order={order} />}
                  <Link className="inline-block font-medium text-primary underline" href={`${ordersRoot}/${order.id}`}
                    aria-label={`View order for ${order.listingTitle}`}>View order</Link>
                </li>
              ))}
            </ul>
          )}
          {!recent && pages > 1 && (
            <nav aria-label="Orders pagination" className="flex flex-wrap items-center justify-between gap-2">
              <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm">Page {list.page} of {pages}</span>
              <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
            </nav>
          )}
        </>
      ) : "listingTitle" in data && (
        <article className={card}>
          <OrderSummary order={data} detail />
          <p className="text-xs text-muted-foreground wrap-anywhere">Order ID {data.id}</p>
          <Link className="inline-block font-medium text-primary underline" href={`/listings/${data.listingId}`}>View listing</Link>
          <OrderFulfillment key={data.id} order={data} role="buyer" onRefresh={reload} />
          <OrderReview key={data.id} order={data} onRefresh={setData} />
          {data.status === "superseded" && (
            <p role="status">This listing changed or was removed. This order is closed. If the item is available, place a new order.</p>
          )}
          {data.status === "pending" && data.paymentStatus === "unpaid" && (
            data.checkoutState === "reconciliation" || data.checkoutState === "initializing" ? (
              <div className="space-y-3 border-t pt-4">
                <p role="status">Payment verification is pending. Please wait before paying again.</p>
                <Button variant="outline" onClick={reload}>Check payment status</Button>
              </div>
            ) : <CheckoutForm key={data.id} order={data} />
          )}
        </article>
      )}
    </section>
)
}
