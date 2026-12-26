import { request } from "./api-request"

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

const path = "/api/seller-applications"

export function getApplication(signal: AbortSignal) {
  return request<ApplicationStatus>(`${path}/me`, "GET", signal)
}

export function submitApplication() {
  return request<Pick<ApplicationStatus, "status">>(path, "POST")
}

export function listPendingApplications(signal: AbortSignal) {
  return request<PendingApplication[]>(`${path}/pending`, "GET", signal)
}

export function approveApplication(id: string) {
  return request<{ status: "approved" }>(`${path}/${encodeURIComponent(id)}/approve`, "POST")
}
