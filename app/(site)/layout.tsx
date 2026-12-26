import { Suspense, type ReactNode } from "react"
import { SiteFooter } from "@/components/layout/site-footer"
import { ShoppingAssistant } from "@/components/layout/shopping-assistant"

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SiteFooter />
      <Suspense fallback={null}>
        <ShoppingAssistant />
      </Suspense>
    </>
  )
}
