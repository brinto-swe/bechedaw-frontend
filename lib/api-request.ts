export class ApiError extends Error {
  constructor(readonly status: number, readonly details?: { message?: string; code?: string; fieldErrors?: Record<string, string[]> }) {
    super("API request failed.")
  }
}

export async function request<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
  signal?: AbortSignal,
  body?: object,
  loginPath = "/login",
): Promise<T> {
  const url = new URL(path, process.env.NEXT_PUBLIC_AUTH_BASE_URL)
  const response = await fetch(url, {
    method,
    credentials: "include",
    cache: "no-store",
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
  return response.json()
}
