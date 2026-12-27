"use client"

import Lenis from "lenis"
import { MotionConfig } from "motion/react"
import { useEffect, useRef, type ReactNode } from "react"
import { Toaster, useSonner } from "sonner"

function PageScroll() {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let lenis: Lenis | undefined
    function syncPreference() {
      lenis?.destroy()
      lenis = preference.matches ? undefined : new Lenis({
        autoRaf: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        anchors: false,
        smoothKeyboard: false,
        syncTouch: false,
      })
    }
    // Let native hash, keyboard and history navigation own their scroll positions.
    const reset = () => lenis?.reset()
    syncPreference()
    preference.addEventListener("change", syncPreference)
    window.addEventListener("popstate", reset)
    window.addEventListener("hashchange", reset)
    window.addEventListener("pageshow", reset)
    window.addEventListener("keydown", reset)
    return () => {
      preference.removeEventListener("change", syncPreference)
      window.removeEventListener("popstate", reset)
      window.removeEventListener("hashchange", reset)
      window.removeEventListener("pageshow", reset)
      window.removeEventListener("keydown", reset)
      lenis?.destroy()
    }
  }, [])
  return null
}

function Notifications() {
  const layer = useRef<HTMLDivElement>(null)
  const { toasts } = useSonner()
  useEffect(() => {
    // A native modal sits above fixed elements. Bring the same toaster above it.
    const element = layer.current!
    if (toasts.length && element.showPopover && document.querySelector("dialog[open]")) {
      element.setAttribute("popover", "manual")
      element.showPopover()
      return () => {
        element.hidePopover()
        element.removeAttribute("popover")
      }
    }
  }, [toasts])

  return (
    <div ref={layer} className="pointer-events-none m-0 border-0 bg-transparent p-0">
      <Toaster position="top-center" theme="light" richColors visibleToasts={3}
        toastOptions={{ classNames: { toast: "pointer-events-auto", title: "wrap-anywhere" } }} />
    </div>
  )
}

export function AppExperience({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <PageScroll />
      <Notifications />
      {children}
    </MotionConfig>
  )
}
