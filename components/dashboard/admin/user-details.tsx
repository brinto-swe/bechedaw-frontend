"use client"

import { useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { deleteUser, updateUser, usersPath, type AdminUserDetail, type UserChanges } from "@/lib/admin-users"
import { ApiError } from "@/lib/api-request"
import { mutationError, success } from "@/lib/feedback"
import { Details, Dialog, fieldClass, Status } from "../records"
import { LoadState, useResource } from "./resource"

const roles = ["buyer", "seller", "admin"] as const
const date = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" })

type Action = { label: string; explanation: string; changes: UserChanges | null }

export function UserDetails({ id, close, onSaved }: {
  id: string
  close: () => void
  onSaved: () => void
}) {
  const { data: user, error, retry, errorStatus } = useResource<AdminUserDetail>(
    `${usersPath}/${encodeURIComponent(id)}`, 0, "user details",
  )
  const [editing, setEditing] = useState(false)
  const [action, setAction] = useState<Action>()
  const [failure, setFailure] = useState("")
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  const banned = user?.status === "banned"

  function cancel() {
    setAction(undefined)
    setEditing(false)
    setFailure("")
  }

  async function save(changes: UserChanges | null, message: string) {
    if (submitting.current) return
    submitting.current = true
    setBusy(true)
    setFailure("")
    try {
      if (changes) await updateUser(id, changes)
      else await deleteUser(id)
      success(message)
      onSaved()
    } catch (cause) {
      setFailure(mutationError(cause, cause instanceof ApiError && cause.details?.message
        ? cause.details.message : "Couldn’t save this change. Please try again."))
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  function edit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get("name")).trim()
    const email = String(form.get("email")).trim().toLowerCase()
    const city = String(form.get("city")).trim() || null
    if (!name) {
      setFailure("Enter a name.")
      return
    }
    void save({ name, email, city }, "Account details updated.")
  }

  return (
    <Dialog title={user?.name ?? "Account details"} close={close} busy={busy}>
      {!user ? (
        errorStatus === 404 ? <p role="alert">This user no longer exists.</p> : <LoadState error={error} retry={retry} />
      ) : editing ? (
        <form onSubmit={edit} className="space-y-4">
          <label className="grid gap-2 text-sm font-medium">
            Name
            <input name="name" className={fieldClass} required maxLength={100} defaultValue={user.name} disabled={busy} />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Email
            <input name="email" type="email" className={fieldClass} required maxLength={254} defaultValue={user.email} disabled={busy} />
          </label>
          <p className="text-sm text-muted-foreground">Changing the email signs the user out and resets email verification.</p>
          <label className="grid gap-2 text-sm font-medium">
            City
            <input name="city" className={fieldClass} maxLength={100} defaultValue={user.city ?? ""} disabled={busy} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" className="h-11" disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
            <Button type="button" variant="outline" className="h-11" disabled={busy} onClick={cancel}>Cancel</Button>
          </div>
        </form>
      ) : (
        <>
          <Details fields={{
            "Account ID": user.id,
            Email: user.email,
            Role: <span className="capitalize">{user.role ?? "Unknown"}</span>,
            City: user.city ?? "—",
            Joined: date.format(new Date(user.createdAt)),
            Status: <Status value={banned ? "Banned" : "Active"} />,
          }} />
          {user.self ? (
            <p className="mt-4 text-sm text-muted-foreground">You can’t manage your own account here.</p>
          ) : action ? (
            <div className="mt-4 space-y-3 rounded-xl bg-muted p-4">
              <h3 className="font-semibold">{action.label}?</h3>
              <p className="text-sm">{action.explanation}</p>
              <div className="flex flex-wrap gap-2">
                <Button className="h-11" disabled={busy} variant={action.changes ? "default" : "destructive"}
                  onClick={() => save(action.changes, `${action.label} completed.`)}>
                  {busy ? "Saving…" : "Confirm"}
                </Button>
                <Button variant="outline" className="h-11" disabled={busy} onClick={cancel}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {!banned && (
                <label className="grid gap-2 text-sm font-medium">
                  Change role
                  <select className={fieldClass} value={user.role ?? ""} onChange={(event) => {
                    const role = roles.find((value) => value === event.target.value)
                    if (!role) return
                    const direction = roles.indexOf(role) > (user.role ? roles.indexOf(user.role) : -1) ? "Promote" : "Demote"
                    setAction({
                      label: `${direction} to ${role}`,
                      explanation: "The user will be signed out and must log in again with their new permissions.",
                      changes: { role },
                    })
                  }}>
                    {!user.role && <option value="" disabled>Choose a role</option>}
                    {roles.map((role) => <option value={role} key={role}>{role[0].toUpperCase() + role.slice(1)}</option>)}
                  </select>
                </label>
              )}
              <div className="flex flex-wrap gap-2">
                <Button className="h-11" onClick={() => setEditing(true)}>Edit user</Button>
                <Button className="h-11" variant="outline" onClick={() => setAction({
                  label: banned ? "Unban user" : "Ban user",
                  explanation: banned ? "This user will be able to sign in again." : "This will end all sessions and block future sign-ins until you unban this user.",
                  changes: { status: banned ? "active" : "banned" },
                })}>{banned ? "Unban user" : "Ban user"}</Button>
                <Button className="h-11" variant="destructive" onClick={() => setAction({
                  label: "Delete user",
                  explanation: "Permanently delete this account and its sign-in methods. Order records will be kept. This cannot be undone.",
                  changes: null,
                })}>Delete user</Button>
              </div>
            </div>
          )}
        </>
      )}
      {failure && <p className="mt-3 text-sm text-destructive" role="alert">{failure}</p>}
    </Dialog>
  )
}
