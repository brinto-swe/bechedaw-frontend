import { toast } from "sonner"
import { ApiError } from "./api-request"

export function success(message: string) {
  toast.success(message, { id: message })
}

export function mutationError(cause: unknown, message: string) {
  // Field errors belong next to the form. The request helper handles expired sessions.
  if (!(cause instanceof ApiError && [400, 401, 413, 422].includes(cause.status))) {
    toast.error(message, { id: message })
  }
  return message
}

const authNotice = "bechedaw:auth-notice"

export function beforeLoginRedirect(action: "signup" | "signout") {
  try {
    sessionStorage.setItem(authNotice, action)
  } catch {
    // Storage may be disabled. The redirect still needs to complete.
  }
}

export function showLoginNotice() {
  try {
    const action = sessionStorage.getItem(authNotice)
    sessionStorage.removeItem(authNotice)
    if (action === "signup") success("Account created.")
    if (action === "signout") success("Signed out.")
  } catch {
    // The login screen works without session storage.
  }
}
