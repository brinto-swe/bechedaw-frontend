"use client"

import { useState } from "react"
import { accountName } from "@/lib/admin-demo"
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
