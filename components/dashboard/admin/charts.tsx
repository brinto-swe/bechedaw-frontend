"use client"

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import { bdt, orderDate, orders, revenue, type Listing } from "@/lib/admin-demo"
import { panelClass } from "../records"

const axis = { fontSize: 11, fill: "#4b625d" }
const colors = { Approved: "#0f766e", Pending: "#d97706", Sold: "#67b9a5", Rejected: "#c76a6a" }

export function Trends({ days }: { days: number }) {
  const size = days <= 7 ? 1 : days <= 30 ? 5 : 15
  const points = Array.from({ length: Math.ceil(days / size) }, (_, index) => {
    const start = days - index * size - 1
    const end = Math.max(0, start - size + 1)
    const rows = orders.filter(({ daysAgo }) => daysAgo >= end && daysAgo <= start)
    const label = orderDate(start).toLocaleDateString("en-BD", { day: "numeric", month: "short", timeZone: "UTC" })
    return { label, orders: rows.length, revenue: revenue(rows) }
  })

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className={panelClass}>
        <h2 className="mb-4 font-semibold">Orders by {size === 1 ? "day" : `${size}-day period`}</h2>
        <ResponsiveContainer width="100%" height={220} minWidth={0}>
          <BarChart data={points} margin={{ top: 8, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#e5ece9" />
            <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} minTickGap={14} />
            <YAxis width={26} allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: "#f0f9f6" }} />
            <Bar dataKey="orders" name="Orders" fill="#0f766e" maxBarSize={36} radius={[5, 5, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className={panelClass}>
        <h2 className="mb-4 font-semibold">Revenue from paid orders</h2>
        <ResponsiveContainer width="100%" height={220} minWidth={0}>
          <AreaChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#e5ece9" />
            <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} minTickGap={14} />
            <YAxis width={46} tick={axis} tickFormatter={(amount) => amount ? `৳${amount / 1000}k` : "৳0"} tickLine={false} axisLine={false} />
            <Tooltip formatter={(amount) => bdt(Number(amount))} />
            <Area dataKey="revenue" name="Revenue" type="monotone" stroke="#0f766e" strokeWidth={2}
              fill="#c9eee3" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </section>
    </div>
  )
}

export function ListingBreakdown({ items }: { items: Listing[] }) {
  const data = Object.entries(colors).map(([name, color]) => ({
    name, color, count: items.filter((item) => item.status === name).length,
  }))
  return (
    <section className={panelClass}>
      <h2 className="font-semibold">Listing status</h2>
      <div className="mt-4 grid items-center gap-4 sm:grid-cols-2">
        <ResponsiveContainer width="100%" height={176} minWidth={0}>
          <PieChart>
            <Pie data={data} dataKey="count" nameKey="name" innerRadius="60%" outerRadius="94%"
              stroke="white" isAnimationActive={false}>
              {data.map(({ name, color }) => <Cell key={name} fill={color} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <dl className="space-y-3 text-sm">
          {data.map(({ name, count, color }) => (
            <div key={name} className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
                {name}
              </dt>
              <dd className="font-semibold">{count}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
