"use client"

import Link from "next/link"
import { useState } from "react"
import { formatPrice } from "@/lib/public-listings"
import { fieldClass, panelClass } from "../records"
import { SellerLoadState, useSellerRequest } from "./resource"
import { SalesChart } from "./sales-chart"
import { sellerRoot } from "./seller-navigation"

export type EarningsResponse = {
  days: number
  startDate: string
  endDate: string
  grossSalesBdt: number
  paidOrderCount: number
  daily: { date: string; amount: number; paidOrderCount: number }[]
}

const date = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" })

export function Earnings() {
  const [days, setDays] = useState(30)
  const { data, error, retry } = useSellerRequest<EarningsResponse>(`/api/seller/earnings?days=${days}`)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select className={`${fieldClass} sm:w-auto`} aria-label="Date range" value={days}
          onChange={(event) => setDays(Number(event.target.value))}>
          {[7, 30, 90].map((range) => <option key={range} value={range}>Last {range} days</option>)}
        </select>
        {data && (
          <p role="status" className="text-sm text-muted-foreground">
            {date.format(new Date(data.startDate))} – {date.format(new Date(data.endDate))} · Asia/Dhaka
          </p>
        )}
      </div>
      {!data ? (
        <div className={panelClass}><SellerLoadState resource="earnings" error={error} retry={retry} /></div>
      ) : (
        <>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className={panelClass}>
              <dt className="text-sm text-muted-foreground">Gross sales</dt>
              <dd className="mt-2 text-2xl font-semibold wrap-anywhere">{formatPrice(data.grossSalesBdt)}</dd>
            </div>
            <div className={panelClass}>
              <dt className="text-sm text-muted-foreground">Paid orders</dt>
              <dd className="mt-2 text-2xl font-semibold">{data.paidOrderCount}</dd>
            </div>
          </dl>
          <section className={panelClass}>
            <h2 className="mb-5 font-semibold">Daily sales · Last {data.days} days</h2>
            {data.paidOrderCount === 0 && (
              <p className="mb-4 text-sm text-muted-foreground">No paid orders in this period.</p>
            )}
            <SalesChart points={data.daily} />
          </section>
        </>
      )}
      <Link href={sellerRoot + "/orders"} className="inline-block font-medium text-primary underline">
        View individual sales in Seller Orders
      </Link>
    </div>
  )
}
