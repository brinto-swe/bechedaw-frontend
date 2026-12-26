import { request } from "./api-request"

export type Category = {
  id: string
  name: string
  description: string
  slug: string
  active: boolean
}

type CategoryInput = Pick<Category, "name" | "description" | "active">

const path = "/api/admin/categories"

export function listCategories(signal: AbortSignal) {
  return request<Category[]>(path, "GET", signal)
}

export function createCategory(input: CategoryInput) {
  return request<Category>(path, "POST", undefined, input)
}

export function updateCategory(id: string, changes: Partial<CategoryInput>) {
  return request<Category>(`${path}/${encodeURIComponent(id)}`, "PATCH", undefined, changes)
}
