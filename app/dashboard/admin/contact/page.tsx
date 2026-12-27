import { ContactInbox } from "@/components/dashboard/admin/contact-inbox"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ContactInboxPage() {
  await requireDashboard("admin")
  return <ContactInbox />
}
