"use client"

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { bdt, demoDate, delivered, totalEarnings } from "@/lib/seller-demo"
import { panelClass } from "../records"

export function SalesChart({ days }: { days: number }) {
  const interval = days <= 7 ? 1 : days <= 30 ? 5 : 15
  const points = Array.from({ length: Math.ceil(days / interval) }, (_, index) => {
    const start = days - 1 - index * interval
    const rows = delivered.filter(({ daysAgo }) => daysAgo <= start && daysAgo > start - interval)
    const date = demoDate(start).toLocaleDateString("en-BD", { day: "numeric", month: "short", timeZone: "UTC" })
    return { date, amount: totalEarnings(rows) }
  })

  return (
    <section className={panelClass}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Sales trend · Last {days} days</h2>
        <span className="text-xs font-medium text-primary">Demo</span>
      </div>
      <ResponsiveContainer width="100%" minWidth={0} height={220}>
        <AreaChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#e5ece9" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={14} />
          <YAxis width={46} tick={{ fontSize: 11 }} tickLine={false} axisLine={false}
            tickFormatter={(amount) => amount ? `৳${amount / 1000}k` : "৳0"} />
          <Tooltip formatter={(value) => bdt(Number(value))} />
          <Area dataKey="amount" name="Earnings" type="monotone" stroke="#0f766e" strokeWidth={2}
            fill="#c9eee3" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
      <p className="mt-2 text-xs text-muted-foreground">
        Delivered sales by {interval === 1 ? "day" : `${interval}-day period`}
      </p>
    </section>
  )
}
