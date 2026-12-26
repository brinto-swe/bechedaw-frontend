import { cookies } from "next/headers"
import { notFound, redirect } from "next/navigation"

import { SignOutButton } from "@/components/auth/sign-out-button"
import { AdminShell } from "@/components/dashboard/admin/admin-shell"
import { PendingApplications } from "@/components/dashboard/pending-applications"
import { SellerApplication } from "@/components/dashboard/seller-application"
import { getDashboard, isRole } from "@/lib/dashboard"

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ role: string }>
}) {
  const { role } = await params
  if (!isRole(role)) notFound()

  const store = await cookies()
  const session = store.get("__Secure-better-auth.session_token") ??
    store.get("better-auth.session_token")
  if (!session) redirect("/login")

  const dashboard = await getDashboard(`${session.name}=${encodeURIComponent(session.value)}`)
    .catch(() => null)
  if (!dashboard) redirect("/login")
  if (dashboard.path !== `/dashboard/${role}`) redirect(dashboard.path)

  if (role === "admin") {
    return (
      <AdminShell title="Seller applications">
        <PendingApplications />
      </AdminShell>
    )
  }

  return (
    <main className="site-container py-10 md:py-16">
      <section className="space-y-6 rounded-[22px] bg-primary/10 p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight">{dashboard.title}</h1>
          <SignOutButton />
        </div>
        <SellerApplication />
      </section>
    </main>
  )
}
