import { PendingApplications } from "@/components/dashboard/pending-applications"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function PendingApplicationsPage() {
  await requireDashboard("admin")
  return <PendingApplications />
}
