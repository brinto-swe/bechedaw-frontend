"use client"

import { Search } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  userListPath, usersPath, type AdminUserDetail, type AdminUsersPage,
} from "@/lib/admin-users"
import { ApiError, request } from "@/lib/api-request"
import { Details, Dialog, fieldClass, Filter, panelClass, RecordTable, Status } from "../records"

const pageSize = 20
const dateFormat = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" })

function display(value: string | null) {
  return value ? value[0].toUpperCase() + value.slice(1) : "—"
}

function useResource<T>(path: string, delay = 0) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setData(undefined)
    setError("")
    const timer = window.setTimeout(() => {
      request<T>(path, "GET", controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setData(result)
        })
        .catch((cause) => {
          if (controller.signal.aborted) return
          if (cause instanceof ApiError && cause.status === 403) {
            setError("You don’t have permission to view these accounts.")
          } else {
            setError("Couldn’t load account data.")
          }
        })
    }, delay)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [path, delay, attempt])

  return { data, error, retry: () => setAttempt((value) => value + 1) }
}

function LoadState({ error, retry }: { error: string; retry: () => void }) {
  if (!error) return <p role="status" className="text-sm text-muted-foreground">Loading…</p>
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="alert" className="text-sm text-red-800">{error}</p>
      <Button variant="outline" className="h-10" onClick={retry}>Retry</Button>
    </div>
  )
}

function UserDetails({ id, close }: { id: string; close: () => void }) {
  const { data, error, retry } = useResource<AdminUserDetail>(`${usersPath}/${encodeURIComponent(id)}`)
  return (
    <Dialog title={data?.name ?? "Account details"} close={close}>
      {data ? (
        <Details fields={{
          "Account ID": data.id,
          Email: data.email,
          Role: display(data.role),
          City: data.city ?? "—",
          Joined: dateFormat.format(new Date(data.createdAt)),
          Status: <Status value={data.status ? display(data.status) : null} />,
        }} />
      ) : <LoadState error={error} retry={retry} />}
    </Dialog>
  )
}

export function People({ sellers = false }: { sellers?: boolean }) {
  const [search, setSearch] = useState("")
  const [role, setRole] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string>()
  const path = userListPath(search, sellers ? "seller" : role.toLowerCase(), page, pageSize)
  const { data, error, retry } = useResource<AdminUsersPage>(path, search ? 250 : 0)
  const pages = data ? Math.ceil(data.total / data.limit) : 0
  const rows = data?.items.map((item) => ({
    ...item,
    status: item.status ? display(item.status) : null,
  }))

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search aria-hidden="true" className="absolute top-3.5 left-3 size-4 text-muted-foreground" />
          <input type="search" aria-label="Search by name or email" placeholder="Search by name or email"
            value={search} className={`${fieldClass} pl-9`}
            onChange={(event) => { setSearch(event.target.value); setPage(1) }} />
        </div>
        {!sellers && (
          <Filter label="Role" value={role} options={["Buyer", "Seller", "Admin"]}
            change={(value) => { setRole(value); setPage(1) }} />
        )}
        {data && (
          <span role="status" className="text-sm text-muted-foreground sm:ml-auto">
            {data.total} {sellers ? "seller" : "user"}{data.total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {!data || !rows ? (
        <div className={panelClass}><LoadState error={error} retry={retry} /></div>
      ) : rows.length === 0 ? (
        <div className={`${panelClass} text-center`}>
          <p>No matching {sellers ? "sellers" : "users"}.</p>
          {(search || role) && (
            <Button variant="link" onClick={() => { setSearch(""); setRole(""); setPage(1) }}>Clear filters</Button>
          )}
        </div>
      ) : (
        <RecordTable
          rows={rows}
          title={(row) => row.name}
          onSelect={(row) => setSelected(row.id)}
          columns={[
            { label: "Name", value: (row) => row.name },
            { label: "Email", value: (row) => row.email },
            sellers
              ? { label: "Joined", value: (row) => dateFormat.format(new Date(row.createdAt)) }
              : { label: "Role", value: (row) => display(row.role) },
          ]}
        />
      )}
      {data && (pages > 1 || page > 1) && (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {data.page} of {pages}</span>
          <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </nav>
      )}
      {selected && <UserDetails id={selected} close={() => setSelected(undefined)} />}
    </section>
  )
}
