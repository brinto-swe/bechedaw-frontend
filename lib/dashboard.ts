import { authenticatedFetch } from "./api-request"

const dashboards = {
  buyer: { path: "/dashboard/buyer", title: "Buyer dashboard" },
  seller: { path: "/dashboard/seller", title: "Seller dashboard" },
  admin: { path: "/dashboard/admin", title: "Admin dashboard" },
} as const

export type Role = keyof typeof dashboards

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && Object.hasOwn(dashboards, value)
}

export async function getDashboard(sessionCookie?: string) {
  const response = await authenticatedFetch("/api/me", {}, sessionCookie)
  if (response.status === 401) return null
  if (response.status === 403) throw new Error("This account has no dashboard access.")
  if (!response.ok) throw new Error("Unable to check dashboard access.")

  const { role } = await response.json()
  if (!isRole(role)) throw new Error("This account has no dashboard access.")
  return dashboards[role]
}
