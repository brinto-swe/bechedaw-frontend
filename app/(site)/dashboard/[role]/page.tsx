import { notFound } from "next/navigation"

import { SignOutButton } from "@/components/auth/sign-out-button"
import { SellerApplication } from "@/components/dashboard/seller-application"
import { SellerListings } from "@/components/dashboard/seller/seller-listings"
import { isRole } from "@/lib/dashboard"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ role: string }>
}) {
  const { role } = await params
  if (!isRole(role) || role === "admin") notFound()
  const dashboard = await requireDashboard(role)

  return (
    <main className="site-container py-10 md:py-16">
      <section className="space-y-6 rounded-[22px] bg-primary/10 p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight">{dashboard.title}</h1>
          <SignOutButton />
        </div>
        <SellerApplication />
        {role === "seller" && <SellerListings />}
      </section>
    </main>
  )
}
