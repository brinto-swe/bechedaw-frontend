"use client"

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { formatPrice } from "@/lib/public-listings"

const tickDate = new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" })
const compactAmount = new Intl.NumberFormat("en-BD", { notation: "compact", maximumFractionDigits: 2 })

export function SalesChart({ points }: { points: { date: string; amount: number }[] }) {
  return (
    <ResponsiveContainer width="100%" minWidth={0} height={220}>
      <AreaChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="#e5ece9" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={14}
          tickFormatter={(value) => tickDate.format(new Date(value))} />
        <YAxis width={56} tick={{ fontSize: 11 }} tickLine={false} axisLine={false}
          tickFormatter={(amount) => `৳${compactAmount.format(amount)}`} />
        <Tooltip formatter={(value) => formatPrice(Number(value))} />
        <Area dataKey="amount" name="Gross sales" type="linear" stroke="#0f766e" strokeWidth={2}
          fill="#c9eee3" isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
