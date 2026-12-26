"use client"

import { bdt, dateLabel, purchases, sales } from "@/lib/seller-demo"
import { Records } from "../records"

export function Orders({ buying = false }: { buying?: boolean }) {
  return (
    <Records
      rows={buying ? purchases : sales}
      title={(order) => order.id}
      columns={[
        { label: "Item", value: (order) => order.title },
        { label: "Order", value: (order) => order.id },
        { label: "Date", value: (order) => dateLabel(order.daysAgo) },
        { label: "Amount", value: (order) => bdt(order.amount) },
      ]}
      details={(order) => ({
        Item: order.title,
        [buying ? "Seller" : "Buyer"]: order.customer,
        "Order date": dateLabel(order.daysAgo),
        "Delivery city": order.city,
        Payment: order.method,
        Amount: bdt(order.amount),
      })}
    />
  )
}
