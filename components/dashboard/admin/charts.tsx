"use client"

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import type { AdminAnalytics } from "@/lib/admin-analytics"
import { formatPrice } from "@/lib/public-listings"
import { panelClass } from "../records"

const axis = { fontSize: 11, fill: "#4b625d" }
const colors = { approved: "#0f766e", pending: "#d97706", sold: "#67b9a5", rejected: "#c76a6a" }
const day = new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" })
const formatDay = (value: unknown) => typeof value === "string" ? day.format(new Date(value)) : ""
const compact = new Intl.NumberFormat("en-BD", { notation: "compact", maximumFractionDigits: 1 })

export function Trends({ daily }: { daily: AdminAnalytics["range"]["daily"] }) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className={panelClass}>
        <h2 className="mb-4 font-semibold">Orders by creation date</h2>
        <ResponsiveContainer width="100%" height={220} minWidth={0}>
          <BarChart data={daily} margin={{ top: 8, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#e5ece9" />
            <XAxis dataKey="date" tickFormatter={formatDay} tick={axis} tickLine={false} axisLine={false} minTickGap={14} />
            <YAxis width={38} allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
            <Tooltip labelFormatter={formatDay} cursor={{ fill: "#f0f9f6" }} />
            <Bar dataKey="orderCount" name="Orders" fill="#0f766e" maxBarSize={36} radius={[5, 5, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className={panelClass}>
        <h2 className="mb-4 font-semibold">Verified sales by payment date</h2>
        <ResponsiveContainer width="100%" height={220} minWidth={0}>
          <AreaChart data={daily} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#e5ece9" />
            <XAxis dataKey="date" tickFormatter={formatDay} tick={axis} tickLine={false} axisLine={false} minTickGap={14} />
            <YAxis width={54} tick={axis} tickFormatter={(value) => `৳${compact.format(value)}`} tickLine={false} axisLine={false} />
            <Tooltip labelFormatter={formatDay} formatter={(amount) => formatPrice(Number(amount))} />
            <Area dataKey="grossSalesBdt" name="Gross sales" type="linear" stroke="#0f766e" strokeWidth={2}
              fill="#c9eee3" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </section>
    </div>
  )
}

export function ListingBreakdown({ counts }: { counts: AdminAnalytics["listingStatus"] }) {
  const data = (Object.keys(colors) as (keyof typeof colors)[]).map((key) => ({
    name: key[0].toUpperCase() + key.slice(1), color: colors[key], count: counts[key],
  }))
  return (
    <section className={panelClass}>
      <h2 className="font-semibold">Listing status · All time</h2>
      <div className="mt-4 grid items-center gap-4 sm:grid-cols-2">
        {data.every(({ count }) => count === 0) ? (
          <p className="text-sm text-muted-foreground">No listings yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={176} minWidth={0}>
            <PieChart>
              <Pie data={data} dataKey="count" nameKey="name" innerRadius="60%" outerRadius="94%"
                stroke="white" isAnimationActive={false}>
                {data.map(({ name, color }) => <Cell key={name} fill={color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )}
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
