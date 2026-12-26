import type { ReactNode } from "react"
import { BuyerShell } from "@/components/dashboard/buyer/buyer-shell"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function BuyerLayout({ children }: { children: ReactNode }) {
  await requireDashboard("buyer")
  return <BuyerShell>{children}</BuyerShell>
}
