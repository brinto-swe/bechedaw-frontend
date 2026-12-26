import { notFound } from "next/navigation"
import Link from "next/link"

import { SignOutButton } from "@/components/auth/sign-out-button"
import { SellerApplication } from "@/components/dashboard/seller-application"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ role: string }>
}) {
  const { role } = await params
  if (role !== "buyer") notFound()
  const dashboard = await requireDashboard(role)

  return (
    <main className="site-container py-10 md:py-16">
      <section className="space-y-6 rounded-[22px] bg-primary/10 p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight">{dashboard.title}</h1>
          <SignOutButton />
        </div>
        <Link href="/dashboard/buyer/orders"
          className="inline-flex min-h-11 items-center rounded-xl border bg-white px-4 font-medium text-primary hover:bg-primary/5 focus-visible:outline-2">
          My Orders
        </Link>
        <SellerApplication />
      </section>
    </main>
  )
}
