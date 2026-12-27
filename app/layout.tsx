import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { SiteNavbar } from "@/components/layout/site-navbar"
import { AppExperience } from "@/components/layout/app-experience"
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <body>
        <ThemeProvider forcedTheme="light" defaultTheme="light" enableSystem={false}>
          <AppExperience>
            <SiteNavbar />
            {children}
          </AppExperience>
        </ThemeProvider>
      </body>
    </html>
  )
}
