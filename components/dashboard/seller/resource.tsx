"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { ApiError, request } from "@/lib/api-request"

export function useSellerRequest<T>(path: string) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<number>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setData(undefined)
    setError(undefined)
    request<T>(path, "GET", controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result)
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause instanceof ApiError ? cause.status : 0)
      })
    return () => controller.abort()
  }, [path, attempt])

  return { data, error, retry: () => setAttempt((value) => value + 1) }
}

export function SellerLoadState({ error, retry, resource }: { error?: number; retry: () => void; resource: string }) {
  if (error === undefined) return <p role="status">Loading…</p>
  if (error === 401) return <p role="status">Redirecting to login…</p>
  if (error === 403) return <p role="alert">You don’t have permission to view seller {resource}.</p>
  if (error === 404 && resource === "order details") return <p role="alert">Order not found.</p>
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="alert">Couldn’t load {resource}.</p>
      <Button variant="outline" onClick={retry}>Retry</Button>
    </div>
  )
}
