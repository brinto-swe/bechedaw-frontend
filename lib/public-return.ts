export function isPublicPage(path: string) {
  return ["/", "/browse", "/categories", "/about", "/contact"].includes(path) || /^\/listings\/[a-f0-9]{24}$/i.test(path)
}

export function publicReturnPath(value: unknown) {
  if (typeof value !== "string") return
  const path = value.split(/[?#]/, 1)[0]
  if (isPublicPage(path)) return value
}
