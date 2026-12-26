import type { ReactNode } from "react"
import { SellerShell } from "@/components/dashboard/seller/seller-shell"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function SellerLayout({ children }: { children: ReactNode }) {
  await requireDashboard("seller")
  return <SellerShell>{children}</SellerShell>
}
