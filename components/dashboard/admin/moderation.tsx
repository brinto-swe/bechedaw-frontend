"use client"

import { useState } from "react"
import { accountName, bdt, orders } from "@/lib/admin-demo"
import { Button } from "@/components/ui/button"
import { useDemo } from "./demo-state"
import { Records } from "../records"

function Decision({ choices, decide }: { choices: string[]; decide: (choice: string) => void }) {
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      {choices.map((choice, index) => (
        <Button key={choice} className="h-11 px-4" variant={index ? "outline" : "default"} onClick={() => decide(choice)}>
          {choice} (demo)
        </Button>
      ))}
    </div>
  )
}

export function ListingModeration() {
  const { items, setItems, groups } = useDemo()
  const [notice, setNotice] = useState("")
  const category = (id: string) => groups.find((group) => group.id === id)?.name

  return (
    <Records
      rows={items}
      title={(row) => row.title}
      notice={notice}
      columns={[
        { label: "Listing", value: (row) => row.title },
        { label: "Seller", value: (row) => accountName(row.seller) },
        { label: "Category", value: (row) => category(row.category) },
        { label: "Price", value: (row) => bdt(row.price) },
      ]}
      details={(row) => ({
        "Listing ID": row.id,
        Seller: accountName(row.seller),
        Category: category(row.category),
        Price: bdt(row.price),
        Condition: row.condition,
        Description: row.description,
      })}
      actions={(row, close) => row.status === "Pending" && (
        <Decision choices={["Approve", "Reject"]} decide={(choice) => {
          const status = choice === "Approve" ? "Approved" : "Rejected"
          setItems((current) => current.map((item) => item.id === row.id ? { ...item, status } : item))
          setNotice(`${row.title} · ${status} in demo`)
          close()
        }} />
      )}
    />
  )
}

export function Reviews() {
  const { feedback, setFeedback } = useDemo()
  const [notice, setNotice] = useState("")
  const rows = feedback.map((review) => ({
    ...review,
    orderInfo: orders.find((order) => order.id === review.order)!,
  }))

  return (
    <Records
      rows={rows}
      title={(row) => `Review for ${row.orderInfo.item}`}
      notice={notice}
      columns={[
        { label: "Item", value: (row) => row.orderInfo.item },
        { label: "Reviewer", value: (row) => accountName(row.orderInfo.buyer) },
        { label: "Rating", value: (row) => `${row.rating} out of 5` },
      ]}
      details={(row) => ({
        Order: `ORD-${row.order}`,
        Reviewer: accountName(row.orderInfo.buyer),
        Seller: accountName(row.orderInfo.seller),
        Rating: `${row.rating} out of 5 stars`,
        Review: row.comment,
      })}
      actions={(row, close) => (
        <Decision choices={[row.status === "Hidden" ? "Publish" : "Hide"]} decide={() => {
          const status = row.status === "Hidden" ? "Published" : "Hidden"
          setFeedback((current) => current.map((item) => item.id === row.id ? { ...item, status } : item))
          setNotice(`Review for ${row.orderInfo.item} · ${status} in demo`)
          close()
        }} />
      )}
    />
  )
}

export function Reports() {
  const { flags, setFlags } = useDemo()
  const [notice, setNotice] = useState("")
  return (
    <Records
      rows={flags}
      title={(row) => `Report on ${row.target}`}
      notice={notice}
      columns={[
        { label: "Listing", value: (row) => row.target },
        { label: "Reason", value: (row) => row.reason },
        { label: "Reporter", value: (row) => accountName(row.reporter) },
      ]}
      details={(row) => ({
        "Report ID": row.id,
        Reporter: accountName(row.reporter),
        Reason: row.reason,
        Description: row.description,
      })}
      actions={(row, close) => row.status === "Pending" && (
        <Decision choices={["Resolve", "Dismiss"]} decide={(choice) => {
          const status = choice === "Resolve" ? "Resolved" : "Dismissed"
          setFlags((current) => current.map((item) => item.id === row.id ? { ...item, status } : item))
          setNotice(`Report on ${row.target} · ${status} in demo`)
          close()
        }} />
      )}
    />
  )
}
