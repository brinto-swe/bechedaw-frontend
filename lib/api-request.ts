export class ApiError extends Error {
  constructor(readonly status: number, readonly details?: { message?: string; code?: string; fieldErrors?: Record<string, string[]> }) {
    super("API request failed.")
  }
}

export async function authenticatedFetch(path: string, options: RequestInit = {}, sessionCookie?: string) {
  const base = process.env.NEXT_PUBLIC_AUTH_BASE_URL
  const tokenUrl = new URL("/api/auth/token", base)
  const url = new URL(path, base)
  if (url.origin !== tokenUrl.origin) throw new Error("Invalid API origin.")

  const headers = new Headers()
  if (sessionCookie) headers.set("cookie", sessionCookie)
  const security = { credentials: "include", cache: "no-store", redirect: "error" } as const
  const issued = await fetch(tokenUrl, { ...security, headers, signal: options.signal })
  if (!issued.ok) return issued
  const { token } = await issued.json()
  if (typeof token !== "string" || !token) throw new Error("Invalid token response.")

  const apiHeaders = new Headers(options.headers)
  if (sessionCookie) apiHeaders.set("cookie", sessionCookie)
  apiHeaders.set("Authorization", `Bearer ${token}`)
  return fetch(url, { ...options, ...security, headers: apiHeaders })
}

export async function requestResponse(
  path: string,
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
  signal?: AbortSignal,
  body?: object,
  loginPath = "/login",
): Promise<Response> {
  const response = await authenticatedFetch(path, {
    method,
    signal,
    ...(body instanceof FormData
      ? { body }
      : body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  })
  if (response.status === 401) {
    window.location.replace(loginPath)
  }
  if (!response.ok) {
    const details = await response.json().catch(() => undefined)
    throw new ApiError(response.status, details)
  }
  return response
}

export async function request<T>(...args: Parameters<typeof requestResponse>): Promise<T> {
  return (await requestResponse(...args)).json()
}
