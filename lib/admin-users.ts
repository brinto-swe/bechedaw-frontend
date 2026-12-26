export type AdminUser = {
  id: string
  name: string
  email: string
  role: "buyer" | "seller" | "admin" | null
  createdAt: string
  status: "active" | "suspended" | null
}

export type AdminUserDetail = AdminUser & { city: string | null }

export type AdminUsersPage = {
  items: AdminUser[]
  page: number
  limit: number
  total: number
}

export const usersPath = "/api/admin/users"

export function userListPath(search: string, role: string, page: number, limit: number) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (search.trim()) query.set("search", search.trim())
  if (role) query.set("role", role)
  return `${usersPath}?${query}`
}
