import { request } from "./api-request"

export type Category = {
  id: string
  name: string
  description: string
  slug: string
  active: boolean
  imageUrl?: string
}

type CategoryInput = Pick<Category, "name" | "description" | "active">

const path = "/api/admin/categories"

export function listCategories(signal: AbortSignal) {
  return request<Category[]>(path, "GET", signal)
}

function categoryBody(input: Partial<CategoryInput>, image?: File) {
  if (!image) return input
  const form = new FormData()
  for (const [key, value] of Object.entries(input)) form.set(key, String(value))
  form.set("image", image)
  return form
}

export function createCategory(input: CategoryInput, image?: File) {
  return request<Category>(path, "POST", undefined, categoryBody(input, image))
}

export function updateCategory(id: string, changes: Partial<CategoryInput> & { removeImage?: true }, image?: File) {
  return request<Category>(`${path}/${encodeURIComponent(id)}`, "PATCH", undefined, categoryBody(changes, image))
}
