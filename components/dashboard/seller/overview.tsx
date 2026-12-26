"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { bdt, dateLabel, delivered, demoDate, sales, totalEarnings } from "@/lib/seller-demo"
import { listSellerListings } from "@/lib/seller-listings"
import { panelClass, Status } from "../records"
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

export function Overview() {
  const points = Array.from({ length: 6 }, (_, index) => {
    const start = 29 - index * 5
    const rows = delivered.filter(({ daysAgo }) => daysAgo <= start && daysAgo > start - 5)
    return { date: demoDate(start).toISOString().slice(0, 10), amount: totalEarnings(rows) }
  })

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
      <div className="grid gap-4 sm:grid-cols-3">
        <ListingCount />
        {[{ label: "Orders received", value: sales.length }, { label: "Earnings", value: bdt(totalEarnings(delivered)) }]
          .map(({ label, value }) => (
            <section className={panelClass} key={label}>
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="font-medium">{label}</h2>
                <span className="text-xs font-medium text-primary">Demo</span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
            </section>
          ))}
      </div>
      <section className={panelClass}>
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <h2 className="font-semibold">Sales trend · Last 30 days</h2>
          <span className="text-xs font-medium text-primary">Demo</span>
        </div>
        <SalesChart points={points} />
        <p className="mt-2 text-xs text-muted-foreground">Delivered sales by 5-day period</p>
      </section>
      <section className={panelClass}>
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <h2 className="font-semibold">Recent orders</h2>
          <span className="text-xs font-medium text-primary">Demo</span>
          <Link href={sellerRoot + "/orders"} className="ml-auto text-sm font-medium text-primary hover:underline">
            View orders
          </Link>
        </div>
        <ul className="divide-y">
          {sales.slice(0, 4).map((order) => (
            <li key={order.id} className="flex flex-wrap items-center gap-3 py-4 text-sm">
              <div className="mr-auto">
                <p className="font-medium">{order.title}</p>
                <p className="text-muted-foreground">{order.id} · {dateLabel(order.daysAgo)}</p>
              </div>
              <Status value={order.status} />
              <span className="font-semibold">{bdt(order.amount)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
