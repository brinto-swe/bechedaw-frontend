import { GoogleLogin } from "@/components/auth/google-login"

export const metadata = { title: "Log in | Bechedaw" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>
}) {
  const { error } = await searchParams

  return (
    <main className="site-container py-12 md:py-24">
      <section className="mx-auto max-w-md rounded-[22px] bg-primary/10 p-6 sm:p-10">
        <GoogleLogin callbackFailed={Boolean(error)} />
      </section>
    </main>
  )
}
