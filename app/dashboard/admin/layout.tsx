import type { ReactNode } from "react"
import { AdminShell } from "@/components/dashboard/admin/admin-shell"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireDashboard("admin")
  return <AdminShell>{children}</AdminShell>
}
