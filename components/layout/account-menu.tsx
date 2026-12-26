"use client"

import { Avatar } from "@base-ui/react/avatar"
import { Menu } from "@base-ui/react/menu"
import { ChevronDown } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { authClient } from "@/lib/auth-client"
import { getDashboard } from "@/lib/dashboard"

const item = "flex min-h-11 cursor-pointer items-center rounded-xl px-4 text-base outline-none data-highlighted:bg-primary/10 data-highlighted:text-primary"

export function AccountMenu({ name, image }: { name: string; image?: string | null }) {
  const pathname = usePathname()
  const [dashboard, setDashboard] = useState<string>()
  const [accessError, setAccessError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setAccessError(false)
    getDashboard().then((result) => {
      if (!active) return
      setDashboard(result?.path)
      setAccessError(!result)
    }).catch(() => {
      if (!active) return
      setDashboard(undefined)
      setAccessError(true)
    })
    return () => { active = false }
  }, [pathname, attempt])

  async function signOut() {
    if (pending) return
    setPending(true)
    setFailed(false)
    try {
      const { error } = await authClient.signOut()
      if (!error) {
        window.location.replace("/login")
        return
      }
    } catch {
      // A failed request leaves the current session in place.
    }
    setPending(false)
    setFailed(true)
  }

  const links = dashboard ? [{ label: "Dashboard", href: dashboard }] : []
  if (dashboard === "/dashboard/buyer") {
    links.push({ label: "My orders", href: dashboard + "/orders" })
  } else if (dashboard === "/dashboard/seller") {
    links.push({ label: "My listings", href: dashboard + "/listings" })
  } else if (dashboard === "/dashboard/admin") {
    links.push({ label: "Seller applications", href: dashboard + "/seller-applications" })
  }
  if (dashboard && dashboard !== "/dashboard/buyer") {
    links.push({ label: "Profile settings", href: dashboard + "/profile" })
  }

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger aria-label={`Account menu for ${name}`}
        className="flex min-h-11 items-center gap-2 rounded-full pr-1 outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Avatar.Root className="grid size-10 place-items-center overflow-hidden rounded-full bg-primary/10 text-lg font-semibold text-primary">
          {image?.startsWith("https://") && (
            <Avatar.Image src={image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
          )}
          <Avatar.Fallback>{Array.from(name.trim())[0]?.toUpperCase() ?? "?"}</Avatar.Fallback>
        </Avatar.Root>
        <ChevronDown className="size-4" aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={10} className="z-50">
          <Menu.Popup className="w-60 max-w-[calc(100vw-2rem)] rounded-2xl border bg-background p-2 shadow-xl outline-none">
            <p className="truncate px-4 py-2 text-sm font-semibold text-muted-foreground">{name}</p>
            {links.map(({ label, href }) => (
              <Menu.LinkItem key={href} render={<Link href={href} />} closeOnClick className={item}>
                {label}
              </Menu.LinkItem>
            ))}
            {accessError ? (
              <Menu.Item className={item} closeOnClick={false} onClick={() => setAttempt((n) => n + 1)}>
                Retry dashboard access
              </Menu.Item>
            ) : !dashboard && <p role="status" className="px-4 py-2 text-sm">Checking access…</p>}
            <Menu.Separator className="my-1 h-px bg-border" />
            <Menu.Item className={item} disabled={pending} onClick={signOut} closeOnClick={false}>
              {pending ? "Signing out…" : "Log out"}
            </Menu.Item>
            {failed && <p role="alert" className="px-4 py-2 text-sm text-red-800">Couldn’t sign out. Please try again.</p>}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
