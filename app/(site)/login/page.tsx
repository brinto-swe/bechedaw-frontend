import { AuthPanel } from "@/components/auth/auth-panel"
import { publicReturnPath } from "@/lib/public-return"

export const metadata = { title: "Log in | Bechedaw" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[]; returnTo?: string | string[] }>
}) {
  const { error, returnTo } = await searchParams
  const returnPath = publicReturnPath(returnTo)

  return <AuthPanel mode="login" callbackFailed={Boolean(error)} banned={error === "BANNED_USER"} returnPath={returnPath} />
}
