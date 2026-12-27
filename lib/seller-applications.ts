import { request, requestResponse } from "./api-request"

export type ApplicationStatus = {
  eligible: boolean
  status: "pending" | "approved" | "rejected" | null
  rejectionReason: string | null
}

export type PendingApplication = {
  id: string
  name: string
  email: string
  submittedAt: string
  businessName: string | null
  description: string | null
  documentType: string | null
}

const path = "/api/seller-applications"

export function getApplication(signal: AbortSignal) {
  return request<ApplicationStatus>(`${path}/me`, "GET", signal)
}

export function submitApplication(data: FormData) {
  return request<Omit<ApplicationStatus, "eligible">>(path, "POST", undefined, data)
}

export function listPendingApplications(signal: AbortSignal) {
  return request<PendingApplication[]>(`${path}/pending`, "GET", signal)
}

export function decideApplication(id: string, decision: "approve" | "reject", reason: string) {
  return request<{ status: "approved" | "rejected" }>(
    `${path}/${encodeURIComponent(id)}/${decision}`, "POST", undefined,
    decision === "reject" ? { reason } : undefined,
  )
}

export async function downloadDocument(id: string) {
  const base = `${path}/${encodeURIComponent(id)}`
  const { token } = await request<{ token: string }>(`${base}/document-access`, "POST")
  const response = await requestResponse(`${base}/document`, "POST", undefined, { token })
  const file = await response.blob()
  const extension = file.type === "application/pdf" ? "pdf" : file.type === "image/jpeg" ? "jpg" : "png"
  const link = document.createElement("a")
  link.href = URL.createObjectURL(file)
  link.download = `supporting-document.${extension}`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
