"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { listings, reports } from "@/lib/admin-demo"

function useDemoState() {
  const [flags, setFlags] = useState(reports)
  const [profile, setProfile] = useState({ name: "Maya Islam", city: "Dhaka" })
  return { items: listings, flags, setFlags, profile, setProfile }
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
