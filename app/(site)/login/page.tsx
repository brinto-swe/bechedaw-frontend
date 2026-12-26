import { AuthPanel } from "@/components/auth/auth-panel"

export const metadata = { title: "Log in | Bechedaw" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[]; returnTo?: string | string[] }>
}) {
  const { error, returnTo } = await searchParams
  const listingPath = typeof returnTo === "string" && /^\/listings\/[a-f0-9]{24}$/i.test(returnTo)
    ? returnTo : undefined

  return <AuthPanel mode="login" callbackFailed={Boolean(error)} listingPath={listingPath} />
}
