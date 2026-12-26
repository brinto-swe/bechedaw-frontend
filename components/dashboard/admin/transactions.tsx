"use client"

import { accountName, bdt, dateLabel, orderDate, orders } from "@/lib/admin-demo"
import { Records, Status } from "../records"

export function Transactions({ payments = false }: { payments?: boolean }) {
  const rows = orders.map((order) => ({
    ...order,
    reference: `${payments ? "PAY" : "ORD"}-${order.id}`,
    status: payments ? order.payment : order.status,
    orderStatus: order.status,
  }))

  return (
    <Records
      rows={rows}
      title={(row) => row.reference}
      columns={[
        { label: payments ? "Payment" : "Order", value: (row) => row.reference },
        { label: payments ? "Method" : "Item", value: (row) => payments ? row.method : row.item },
        { label: "Buyer", value: (row) => accountName(row.buyer) },
        { label: "Amount", value: (row) => bdt(row.amount) },
      ]}
      details={(row) => ({
        [payments ? "Order" : "Payment"]: `${payments ? "ORD" : "PAY"}-${row.id}`,
        Item: row.item,
        Buyer: accountName(row.buyer),
        Seller: accountName(row.seller),
        "Order date": dateLabel(orderDate(row.daysAgo)),
        Amount: bdt(row.amount),
        Method: row.method,
        [payments ? "Order status" : "Payment status"]: <Status value={payments ? row.orderStatus : row.payment} />,
      })}
    />
  )
}
