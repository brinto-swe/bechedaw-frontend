"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { categories, listings, reports, reviews } from "@/lib/admin-demo"

function useDemoState() {
  const [items, setItems] = useState(listings)
  const [groups, setGroups] = useState(categories)
  const [feedback, setFeedback] = useState(reviews)
  const [flags, setFlags] = useState(reports)
  const [profile, setProfile] = useState({ name: "Maya Islam", city: "Dhaka" })
  return { items, setItems, groups, setGroups, feedback, setFeedback, flags, setFlags, profile, setProfile }
}

const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  return <DemoContext.Provider value={useDemoState()}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const state = useContext(DemoContext)
  if (!state) throw new Error("Missing demo provider")
  return state
}
