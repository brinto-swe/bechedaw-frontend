"use client"

import { Avatar } from "@base-ui/react/avatar"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { ApiError, request } from "@/lib/api-request"
import { authClient } from "@/lib/auth-client"
import { mutationError, success } from "@/lib/feedback"
import { ImagePicker } from "./image-picker"
import { Details, fieldClass, panelClass } from "./records"

type Profile = {
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  phone: string
  address: string
} & ({ role: "buyer" } | { role: "seller"; businessName: string; businessDescription: string })

const path = "/api/me/profile"
const label = "grid min-w-0 gap-2 text-sm font-medium"

export function AccountProfile() {
  const { refetch } = authClient.useSession()
  const [profile, setProfile] = useState<Profile>()
  const [image, setImage] = useState<File>()
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const submitting = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    setError("")
    request<Profile>(path, "GET", controller.signal).then(setProfile).catch(() => {
      if (!controller.signal.aborted) setError("Couldn’t load your profile.")
    })
    return () => controller.abort()
  }, [attempt])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile || submitting.current) return
    const data = new FormData(event.currentTarget)
    setError("")
    setNotice("")
    const name = String(data.get("name")).trim()
    if (!/\p{L}/u.test(name)) {
      setError("Enter a name containing at least one letter.")
      return
    }
    data.set("name", name)
    if (!image) data.delete("image")
    if (profile.role === "seller" && !String(data.get("businessName")).trim()) {
      if (profile.businessName) {
        setError("Enter your business name.")
        return
      }
      data.delete("businessName")
    }
    submitting.current = true
    setSaving(true)
    try {
      const saved = await request<Profile>(path, "PATCH", undefined, data)
      setProfile(saved)
      setImage(undefined)
      success("Profile saved.")
      void refetch().catch(() => setNotice("Profile saved. Refresh to update the account menu."))
    } catch (cause) {
      setError(mutationError(cause, (cause instanceof ApiError && cause.details?.message) || "Couldn’t save your profile. Please try again."))
    } finally {
      submitting.current = false
      setSaving(false)
    }
  }

  if (!profile) return (
    <section className={panelClass}>
      {error ? (
        <div className="space-y-3">
          <p role="alert">{error}</p>
          <Button variant="outline" onClick={() => setAttempt((value) => value + 1)}>Retry</Button>
        </div>
      ) : <p role="status">Loading profile…</p>}
    </section>
  )

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={panelClass}>
        <h2 className="mb-4 font-semibold">Account details</h2>
        <div className="mb-4 flex items-center gap-3">
          <Avatar.Root className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-xl font-semibold text-primary">
            {profile.image?.startsWith("https://") && (
              <Avatar.Image src={profile.image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
            )}
            <Avatar.Fallback>{Array.from(profile.name.trim())[0]?.toUpperCase() ?? "?"}</Avatar.Fallback>
          </Avatar.Root>
          <p className="font-semibold wrap-anywhere">{profile.name}</p>
        </div>
        <Details fields={{
          Email: profile.email,
          Role: profile.role === "seller" ? "Seller" : "Buyer",
          "Email verification": profile.emailVerified ? "Verified" : "Unverified",
        }} />
      </section>
      <form className={panelClass} onSubmit={save} onChange={() => { setError(""); setNotice("") }}>
        <h2 className="mb-4 font-semibold">Edit profile</h2>
        <fieldset className="min-w-0 space-y-4" disabled={saving}>
          <ImagePicker key={profile.image} image={image} onChange={setImage} label="Replace profile photo (optional)" />
          <label className={label}>
            Name
            <input className={fieldClass} name="name" autoComplete="name" required maxLength={100} defaultValue={profile.name} />
          </label>
          <label className={label}>
            Phone
            <input className={fieldClass} name="phone" type="tel" autoComplete="tel" maxLength={16}
              pattern="\+?[0-9]{7,15}" defaultValue={profile.phone} />
            <span className="text-xs text-muted-foreground">7–15 digits with an optional leading +</span>
          </label>
          <label className={label}>
            Address
            <input className={fieldClass} name="address" autoComplete="street-address" maxLength={300} defaultValue={profile.address} />
          </label>
          <p className="text-sm text-muted-foreground">Your phone and address are private.</p>
          {profile.role === "seller" && (
            <>
              <label className={label}>
                Business name
                <input className={fieldClass} name="businessName" maxLength={100} defaultValue={profile.businessName} />
              </label>
              <label className={label}>
                Business description
                <textarea className={`${fieldClass} h-28 py-3`} name="businessDescription" maxLength={1000}
                  defaultValue={profile.businessDescription} />
              </label>
            </>
          )}
          <Button className="h-11 w-full sm:w-auto" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </fieldset>
        {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mt-3 text-sm text-primary">{notice}</p>}
      </form>
    </div>
  )
}
