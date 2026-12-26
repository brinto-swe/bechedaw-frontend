import Link from "next/link"
import { ArrowRight, ShoppingBag } from "lucide-react"
import { BuyerOrders } from "@/components/dashboard/buyer/orders"
import { SellerApplication } from "@/components/dashboard/seller-application"
import { ordersRoot } from "@/lib/buyer-orders"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function BuyerPage() {
  await requireDashboard("buyer")
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Link href="/browse" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-white">
          Browse listings <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link href={ordersRoot} className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-white px-4 text-sm font-medium text-primary">
          <ShoppingBag className="size-4" aria-hidden="true" /> My Orders
        </Link>
      </div>
      <BuyerOrders recent />
      <SellerApplication />
    </>
  )
}
