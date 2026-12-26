import { Categories } from "@/components/dashboard/admin/categories"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function CategoriesPage() {
  await requireDashboard("admin")
  return <Categories />
}
