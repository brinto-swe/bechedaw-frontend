import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"
import { getDashboard, type Role } from "./dashboard"

export const verifiedDashboard = cache(async () => {
  const store = await cookies()
  const session = store.get("__Secure-better-auth.session_token") ??
    store.get("better-auth.session_token")
  if (!session) return null
  return getDashboard(`${session.name}=${encodeURIComponent(session.value)}`)
})

export async function requireDashboard(role: Role) {
  const dashboard = await verifiedDashboard().catch(() => null)
  if (!dashboard) redirect("/login")
  if (dashboard.path !== `/dashboard/${role}`) redirect(dashboard.path)
  return dashboard
}
