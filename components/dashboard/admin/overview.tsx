"use client"

import { ArrowRight, Banknote, Package, ShoppingBag, Store, Users, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import type { AdminAnalytics } from "@/lib/admin-analytics"
import { formatPrice } from "@/lib/public-listings"
import { adminRoot } from "./admin-navigation"
import { ListingBreakdown, Trends } from "./charts"
import { LoadState, useResource } from "./resource"
import { formatTime, type Order } from "./transactions"
import { fieldClass, panelClass, Status } from "../records"

type Metric = { label: string; value: string | number; icon: LucideIcon }

function Metrics({ metrics }: { metrics: Metric[] }) {
  return (
    <dl className={`grid grid-cols-2 gap-3 ${metrics.length === 5 ? "md:grid-cols-3 xl:grid-cols-5" : "md:grid-cols-3"}`}>
      {metrics.map(({ label, value, icon: Icon }) => (
        <div key={label} className={`${panelClass} px-4 last:col-span-2 md:last:col-span-1`}>
          <dt className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" /> {label}
          </dt>
          <dd className="mt-3 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const date = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" })

function useAnalytics(days: number) {
  return useResource<AdminAnalytics>(`/api/admin/analytics?days=${days}`, 0, "analytics")
}

function RecentOrders() {
  const { data, error, retry } = useResource<{ items: Order[] }>("/api/admin/orders?page=1&limit=5", 0, "recent orders")
  return (
    <section className={panelClass}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Recent orders</h2>
        <Link href={adminRoot + "/orders"} className="text-sm font-medium text-primary hover:underline">View orders</Link>
      </div>
      {!data ? <LoadState error={error} retry={retry} /> : !data.items.length ? (
        <p className="text-sm text-muted-foreground">No orders yet.</p>
      ) : (
        <ul className="divide-y">
          {data.items.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <div className="min-w-0 flex-1 basis-48 wrap-anywhere">
                <p className="font-medium">{order.listingTitle}</p>
                <p className="text-muted-foreground">{order.id} · {formatTime(order.createdAt)}</p>
              </div>
              <Status value={order.status[0].toUpperCase() + order.status.slice(1)} />
              <span className="font-medium">{formatPrice(order.price)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function OverviewSummary() {
  const { data, error, retry } = useAnalytics(30)
  if (!data) return <div className={panelClass}><LoadState error={error} retry={retry} /></div>

  const { lifetime, pending, listingStatus, range } = data
  const shortcuts = [
    { label: "Seller applications", path: "/seller-applications", count: pending.sellerApplications },
    { label: "Listings to review", path: "/listings?status=pending", count: pending.listings },
    { label: "Pending orders", path: "/orders?status=pending", count: pending.orders },
  ]
  return (
    <>
      <Metrics metrics={[
        { label: "Users · All time", value: lifetime.users, icon: Users },
        { label: "Sellers · All time", value: lifetime.sellers, icon: Store },
        { label: "Listings · All time", value: lifetime.listings, icon: Package },
        { label: "Orders · All time", value: lifetime.orders, icon: ShoppingBag },
        { label: "Gross sales · Last 30 days", value: formatPrice(range.grossSalesBdt), icon: Banknote },
      ]} />
      <div className="grid gap-4 xl:grid-cols-2">
        <section className={panelClass}>
          <h2 className="mb-2 font-semibold">Pending work</h2>
          <div className="divide-y">
            {shortcuts.map(({ label, path, count }) => (
              <Link key={path} href={adminRoot + path}
                className="flex min-h-12 items-center gap-3 text-sm font-medium hover:text-primary focus-visible:outline-2">
                {label}
                <span className="ml-auto rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary">{count}</span>
                <ArrowRight className="size-4 text-primary" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
        <ListingBreakdown counts={listingStatus} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Last 30 days</h2>
        <Link href={adminRoot + "/analytics"} className="text-sm font-medium text-primary hover:underline">View analytics</Link>
      </div>
      <Trends daily={range.daily} />
    </>
  )
}

export function Overview() {
  return (
    <>
      <OverviewSummary />
      <RecentOrders />
    </>
  )
}

function Period({ days }: { days: number }) {
  const { data, error, retry } = useAnalytics(days)
  if (!data) return <div className={panelClass}><LoadState error={error} retry={retry} /></div>

  const { range } = data
  return (
    <>
      <p role="status" className="text-sm text-muted-foreground">
        {date.format(new Date(range.startDate))} – {date.format(new Date(range.endDate))} · Asia/Dhaka
      </p>
      <Metrics metrics={[
        { label: "Orders created", value: range.orderCount, icon: ShoppingBag },
        { label: "Verified paid orders", value: range.paidOrderCount, icon: Package },
        { label: "Gross sales", value: formatPrice(range.grossSalesBdt), icon: Banknote },
      ]} />
      {range.orderCount === 0 && range.paidOrderCount === 0 && (
        <p className="text-sm text-muted-foreground">No orders or verified payments in this period.</p>
      )}
      <Trends daily={range.daily} />
      <section className={panelClass}>
        <h2 className="mb-3 font-semibold">Outcomes for orders created in this period</h2>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Object.entries(range.orderStatus).map(([status, count]) => (
            <div key={status} className="flex items-center justify-between gap-2 rounded-xl bg-primary/5 p-3 text-sm">
              <dt className="capitalize">{status}</dt>
              <dd className="font-semibold">{count}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}

export function Analytics() {
  const [days, setDays] = useState(30)
  return (
    <>
      <select className={`${fieldClass} sm:w-auto`} aria-label="Date range" value={days}
        onChange={(event) => setDays(Number(event.target.value))}>
        {[7, 30, 90].map((range) => <option key={range} value={range}>Last {range} days</option>)}
      </select>
      <Period key={days} days={days} />
    </>
  )
}
