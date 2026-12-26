import { request } from "./api-request"

export type AdminUser = {
  id: string
  name: string
  email: string
  role: "buyer" | "seller" | "admin" | null
  createdAt: string
  status: "active" | "banned"
  self: boolean
}

export type AdminUserDetail = AdminUser & { city: string | null }

export type AdminUsersPage = {
  items: AdminUser[]
  page: number
  limit: number
  total: number
}

export const usersPath = "/api/admin/users"

export function userListPath(search: string, role: string, status: string, page: number, limit: number) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (search.trim()) query.set("search", search.trim())
  if (role) query.set("role", role)
  if (status) query.set("status", status)
  return `${usersPath}?${query}`
}

export type UserChanges = Partial<Pick<AdminUserDetail, "name" | "email" | "city" | "status">> & {
  role?: NonNullable<AdminUser["role"]>
}

export function updateUser(id: string, changes: UserChanges) {
  return request<AdminUserDetail>(`${usersPath}/${encodeURIComponent(id)}`, "PATCH", undefined, changes)
}

export function deleteUser(id: string) {
  return request<{ deleted: true }>(`${usersPath}/${encodeURIComponent(id)}`, "DELETE")
}
