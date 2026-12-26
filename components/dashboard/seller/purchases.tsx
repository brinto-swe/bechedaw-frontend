"use client"

import { bdt, dateLabel, purchases } from "@/lib/seller-demo"
import { Records } from "../records"

export function Purchases() {
  return (
    <Records
      rows={purchases}
      title={(order) => order.id}
      columns={[
        { label: "Item", value: (order) => order.title },
        { label: "Order", value: (order) => order.id },
        { label: "Date", value: (order) => dateLabel(order.daysAgo) },
        { label: "Amount", value: (order) => bdt(order.amount) },
      ]}
      details={(order) => ({
        Item: order.title,
        Seller: order.customer,
        "Order date": dateLabel(order.daysAgo),
        "Delivery city": order.city,
        Payment: order.method,
        Amount: bdt(order.amount),
      })}
    />
  )
}
