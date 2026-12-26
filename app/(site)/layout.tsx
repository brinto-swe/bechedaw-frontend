import type { ReactNode } from "react"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteNavbar } from "@/components/layout/site-navbar"

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNavbar />
      {children}
      <SiteFooter />
    </>
  )
}
