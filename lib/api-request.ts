export class ApiError extends Error {
  constructor(readonly status: number) {
    super("API request failed.")
  }
}

export async function request<T>(path: string, method: "GET" | "POST", signal?: AbortSignal): Promise<T> {
  const url = new URL(path, process.env.NEXT_PUBLIC_AUTH_BASE_URL)
  const response = await fetch(url, { method, credentials: "include", cache: "no-store", signal })
  if (response.status === 401) {
    window.location.replace("/login")
  }
  if (!response.ok) throw new ApiError(response.status)
  return response.json()
}
