"use client"

import { useState } from "react"
import { bdt, dateLabel, delivered, totalEarnings } from "@/lib/seller-demo"
import { fieldClass, panelClass } from "../records"
import { SalesChart } from "./sales-chart"

export function Earnings() {
  const [days, setDays] = useState(30)
  const transactions = delivered.filter(({ daysAgo }) => daysAgo < days)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select className={`${fieldClass} sm:w-auto`} aria-label="Date range" value={days}
          onChange={(event) => setDays(Number(event.target.value))}>
          {[7, 30, 90].map((range) => <option key={range} value={range}>Last {range} days</option>)}
        </select>
        <p role="status" className="text-sm text-muted-foreground">{dateLabel(days - 1)} – {dateLabel(0)}</p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className={panelClass}>
          <dt className="text-sm text-muted-foreground">Total earnings</dt>
          <dd className="mt-2 text-2xl font-semibold">{bdt(totalEarnings(transactions))}</dd>
        </div>
        <div className={panelClass}>
          <dt className="text-sm text-muted-foreground">Delivered orders</dt>
          <dd className="mt-2 text-2xl font-semibold">{transactions.length}</dd>
        </div>
      </dl>
      <SalesChart days={days} />
      <section className={panelClass}>
        <h2 className="font-semibold">Transactions</h2>
        <ul className="mt-2 divide-y">
          {transactions.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center gap-3 py-4 text-sm">
              <div className="mr-auto">
                <p className="font-medium">{order.title}</p>
                <p className="text-muted-foreground">{order.id} · {dateLabel(order.daysAgo)}</p>
              </div>
              <span>{order.method}</span>
              <span className="font-semibold text-primary">{bdt(order.amount)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
