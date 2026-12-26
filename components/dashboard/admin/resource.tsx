"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { ApiError, request } from "@/lib/api-request"

export function useResource<T>(path: string, delay = 0, resource = "account data") {
  const [data, setData] = useState<T>()
  const [error, setError] = useState("")
  const [errorStatus, setErrorStatus] = useState<number>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setData(undefined)
    setError("")
    setErrorStatus(undefined)
    const timer = window.setTimeout(() => {
      request<T>(path, "GET", controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setData(result)
        })
        .catch((cause) => {
          if (controller.signal.aborted) return
          if (cause instanceof ApiError) setErrorStatus(cause.status)
          if (cause instanceof ApiError && cause.status === 403) {
            setError(`You don’t have permission to view ${resource}.`)
          } else {
            setError(`Couldn’t load ${resource}.`)
          }
        })
    }, delay)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [path, delay, attempt, resource])

  return { data, error, errorStatus, retry: () => setAttempt((value) => value + 1) }
}

export function LoadState({ error, retry }: { error: string; retry: () => void }) {
  if (!error) return <p role="status" className="text-sm text-muted-foreground">Loading…</p>
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="alert" className="text-sm text-red-800">{error}</p>
      <Button variant="outline" className="h-10" onClick={retry}>Retry</Button>
    </div>
  )
}
