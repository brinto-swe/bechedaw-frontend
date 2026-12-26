"use client"

import { ArrowRight, Banknote, Package, ShoppingBag, Store, Users, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { accounts, bdt, dateLabel, orderDate, orders, revenue } from "@/lib/admin-demo"
import { adminRoot } from "./admin-navigation"
import { ListingBreakdown, Trends } from "./charts"
import { useDemo } from "./demo-state"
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
          <dd className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Overview() {
  const { items, flags } = useDemo()
  const pending = [
    { label: "Seller applications", path: "/seller-applications", count: "Live" },
    { label: "Listings to review", path: "/listings?status=Pending", count: items.filter((item) => item.status === "Pending").length },
    { label: "Open reports", path: "/reports?status=Pending", count: flags.filter((flag) => flag.status === "Pending").length },
    { label: "Pending orders", path: "/orders?status=Pending", count: orders.filter((order) => order.status === "Pending").length },
  ]
  return (
    <>
      <Metrics metrics={[
        { label: "Users", value: accounts.length, icon: Users },
        { label: "Sellers", value: accounts.filter(({ role }) => role === "Seller").length, icon: Store },
        { label: "Listings", value: items.length, icon: Package },
        { label: "Orders", value: orders.length, icon: ShoppingBag },
        { label: "Revenue", value: bdt(revenue(orders)), icon: Banknote },
      ]} />
      <div className="grid gap-4 xl:grid-cols-2">
        <section className={panelClass}>
          <h2 className="mb-2 font-semibold">Pending work</h2>
          <div className="divide-y">
            {pending.map(({ label, path, count }) => (
              <Link key={path} href={adminRoot + path}
                className="flex min-h-12 items-center gap-3 text-sm font-medium hover:text-primary focus-visible:outline-2">
                {label}
                <span className="ml-auto rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary">{count}</span>
                <ArrowRight className="size-4 text-primary" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
        <ListingBreakdown items={items} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Last 30 days</h2>
        <Link href={adminRoot + "/analytics"} className="text-sm font-medium text-primary hover:underline">View analytics</Link>
      </div>
      <Trends days={30} />
      <section className={panelClass}>
        <h2 className="mb-2 font-semibold">Recent activity</h2>
        <ul className="divide-y">
          {orders.slice(0, 4).map((order) => (
            <li key={order.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <div className="mr-auto">
                <p className="font-medium">{order.item}</p>
                <p className="text-muted-foreground">ORD-{order.id} · {dateLabel(orderDate(order.daysAgo))}</p>
              </div>
              <Status value={order.status} />
              <span className="font-medium">{bdt(order.amount)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export function Analytics() {
  const [days, setDays] = useState(30)
  const rows = orders.filter((order) => order.daysAgo < days)
  const paid = rows.filter(({ payment }) => payment === "Paid")
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <select className={`${fieldClass} sm:w-auto`} aria-label="Date range" value={days}
          onChange={(event) => setDays(Number(event.target.value))}>
          {[7, 30, 90].map((range) => <option key={range} value={range}>Last {range} days</option>)}
        </select>
        <p role="status" className="text-sm text-muted-foreground">
          {dateLabel(orderDate(days - 1))} – {dateLabel(orderDate(0))}
        </p>
      </div>
      <Metrics metrics={[
        { label: "Orders", value: rows.length, icon: ShoppingBag },
        { label: "Paid orders", value: paid.length, icon: Package },
        { label: "Revenue", value: bdt(revenue(rows)), icon: Banknote },
      ]} />
      <Trends days={days} />
      <section className={panelClass}>
        <h2 className="mb-3 font-semibold">Order outcomes</h2>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Array.from(new Set(orders.map(({ status }) => status))).map((status) => (
            <div key={status} className="flex items-center justify-between gap-2 rounded-xl bg-primary/5 p-3 text-sm">
              <dt>{status}</dt>
              <dd className="font-semibold">{rows.filter((row) => row.status === status).length}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}
