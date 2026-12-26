"use client"

import { Search } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  userListPath, type AdminUsersPage,
} from "@/lib/admin-users"
import { LoadState, useResource } from "./resource"
import { fieldClass, Filter, panelClass, RecordTable } from "../records"
import { UserDetails } from "./user-details"

const pageSize = 20
const dateFormat = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" })

function display(value: string | null) {
  return value ? value[0].toUpperCase() + value.slice(1) : "—"
}

export function People({ sellers = false }: { sellers?: boolean }) {
  const [search, setSearch] = useState("")
  const [role, setRole] = useState("")
  const [status, setStatus] = useState("")
  const [notice, setNotice] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string>()
  const path = userListPath(search, sellers ? "seller" : role.toLowerCase(), status.toLowerCase(), page, pageSize)
  const { data, error, retry } = useResource<AdminUsersPage>(path, search ? 250 : 0)
  const pages = data ? Math.ceil(data.total / data.limit) : 0
  useEffect(() => {
    if (data && data.page === page && page > Math.max(1, pages)) setPage(Math.max(1, pages))
  }, [data, page, pages])
  const rows = data?.items.map((item) => ({
    ...item,
    status: display(item.status),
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
        <Filter label="Status" value={status} options={["Active", "Banned"]}
          change={(value) => { setStatus(value); setPage(1) }} />
        {data && (
          <span role="status" className="text-sm text-muted-foreground sm:ml-auto">
            {data.total} {sellers ? "seller" : "user"}{data.total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {notice && <p role="status" className="text-sm font-medium text-primary wrap-anywhere">{notice}</p>}
      {!data || !rows ? (
        <div className={panelClass}><LoadState error={error} retry={retry} /></div>
      ) : rows.length === 0 ? (
        <div className={`${panelClass} text-center`}>
          <p>No matching {sellers ? "sellers" : "users"}.</p>
          {(search || role || status) && (
            <Button variant="link" onClick={() => { setSearch(""); setRole(""); setStatus(""); setPage(1) }}>Clear filters</Button>
          )}
        </div>
      ) : (
        <RecordTable
          rows={rows}
          title={(row) => row.name}
          onSelect={(row) => { setNotice(""); setSelected(row.id) }}
          actionLabel="Manage"
          columns={[
            { label: "Name", value: (row) => row.self ? `${row.name} (you)` : row.name },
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
      {selected && <UserDetails id={selected} close={() => setSelected(undefined)} onSaved={(message) => {
        setSelected(undefined)
        setNotice(message)
        retry()
      }} />}
    </section>
  )
}
