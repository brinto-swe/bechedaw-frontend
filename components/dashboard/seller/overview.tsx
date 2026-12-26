"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/public-listings"
import { listSellerListings } from "@/lib/seller-listings"
import { panelClass, Status } from "../records"
import type { EarningsResponse } from "./earnings"
import { orderDate, type OrdersPage } from "./orders"
import { SellerLoadState, useSellerRequest } from "./resource"
import { SalesChart } from "./sales-chart"
import { sellerRoot } from "./seller-navigation"

function ListingCount() {
  const [count, setCount] = useState<number>()
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    listSellerListings(1, controller.signal)
      .then(({ total }) => {
        if (!controller.signal.aborted) setCount(total)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [attempt])

  return (
    <section className={panelClass}>
      <div className="flex justify-between gap-2">
        <h2 className="font-medium">My listings</h2>
        <span className="text-xs font-medium text-primary">Live</span>
      </div>
      {error ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-red-800">Couldn’t load listings.</p>
          <Button variant="outline" onClick={() => { setError(false); setAttempt((value) => value + 1) }}>Retry</Button>
        </div>
      ) : count === undefined ? (
        <p role="status" className="mt-3 text-sm text-muted-foreground">Loading…</p>
      ) : <p className="mt-3 text-2xl font-semibold">{count}</p>}
    </section>
  )
}

function SalesMetrics() {
  const { data, error, retry } = useSellerRequest<EarningsResponse>("/api/seller/earnings?days=30")
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <ListingCount />
        {data ? (
          <>
            <section className={panelClass}>
              <h2 className="font-medium">Paid orders</h2>
              <p className="text-sm text-muted-foreground">Last 30 days</p>
              <p className="mt-3 text-2xl font-semibold">{data.paidOrderCount}</p>
            </section>
            <section className={panelClass}>
              <h2 className="font-medium">Gross sales</h2>
              <p className="text-sm text-muted-foreground">Last 30 days</p>
              <p className="mt-3 text-2xl font-semibold wrap-anywhere">{formatPrice(data.grossSalesBdt)}</p>
            </section>
          </>
        ) : (
          <section className={`${panelClass} sm:col-span-2`}>
            <h2 className="mb-3 font-medium">Sales · Last 30 days</h2>
            <SellerLoadState resource="earnings" error={error} retry={retry} />
          </section>
        )}
      </div>
      {data && (
        <section className={panelClass}>
          <h2 className="mb-5 font-semibold">Daily sales · Last 30 days</h2>
          {data.paidOrderCount === 0 && (
            <p className="mb-4 text-sm text-muted-foreground">No paid orders in the last 30 days.</p>
          )}
          <SalesChart points={data.daily} />
        </section>
      )}
    </>
  )
}

function RecentOrders() {
  const { data, error, retry } = useSellerRequest<OrdersPage>("/api/seller/orders?page=1&limit=5")
  const orders = sellerRoot + "/orders"
  return (
    <section className={panelClass}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Recent paid orders</h2>
        <Link href={orders} className="text-sm font-medium text-primary hover:underline">Seller Orders</Link>
      </div>
      {!data ? (
        <SellerLoadState resource="orders" error={error} retry={retry} />
      ) : data.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">You haven’t received any paid orders yet.</p>
      ) : (
        <ul className="divide-y">
          {data.items.map((order) => (
            <li key={order.id}>
              <Link href={`${orders}?order=${encodeURIComponent(order.id)}`}
                className="flex flex-wrap items-center gap-3 py-4 text-sm hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-ring">
                <div className="min-w-0 flex-1 basis-48 wrap-anywhere">
                  <p className="font-medium">{order.listingTitle}</p>
                  <p className="text-muted-foreground">{order.id} · {orderDate.format(new Date(order.createdAt))}</p>
                </div>
                <Status value={order.paymentStatus === "paid" ? "Paid" : order.paymentStatus} />
                <span className="font-semibold">{formatPrice(order.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function Overview() {
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Link href={sellerRoot + "/create-listing"}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2">
          <Plus aria-hidden="true" className="size-4" /> Create listing
        </Link>
        <Link href={sellerRoot + "/listings"}
          className="inline-flex h-11 items-center gap-2 rounded-xl border bg-white px-4 text-sm font-medium focus-visible:outline-2">
          My listings <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <SalesMetrics />
      <RecentOrders />
    </>
  )
}
