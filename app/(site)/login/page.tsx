import { AuthPanel } from "@/components/auth/auth-panel"

export const metadata = { title: "Log in | Bechedaw" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>
}) {
  const { error } = await searchParams

  return <AuthPanel mode="login" callbackFailed={Boolean(error)} />
}
