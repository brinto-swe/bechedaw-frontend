export type ApplicationStatus = {
  eligible: boolean
  status: "pending" | "approved" | null
}

export type PendingApplication = {
  id: string
  name: string
  email: string
  submittedAt: string
}

async function request<T>(path: string, method: "GET" | "POST", signal?: AbortSignal): Promise<T> {
  const url = new URL(`/api/seller-applications${path}`, process.env.NEXT_PUBLIC_AUTH_BASE_URL)
  const response = await fetch(url, { method, credentials: "include", cache: "no-store", signal })
  if (response.status === 401) {
    window.location.replace("/login")
  }
  if (!response.ok) throw new Error("Seller application request failed.")
  return response.json()
}

export function getApplication(signal: AbortSignal) {
  return request<ApplicationStatus>("/me", "GET", signal)
}

export function submitApplication() {
  return request<Pick<ApplicationStatus, "status">>("", "POST")
}

export function listPendingApplications(signal: AbortSignal) {
  return request<PendingApplication[]>("/pending", "GET", signal)
}

export function approveApplication(id: string) {
  return request<{ status: "approved" }>(`/${encodeURIComponent(id)}/approve`, "POST")
}
