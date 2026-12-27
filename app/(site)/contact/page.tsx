import { Reveal } from "@/components/ui/reveal"
import { ContactForm } from "@/components/contact/contact-form"

export const metadata = { title: "Contact us | Bechedaw" }

export default function ContactPage() {
  return (
    <main className="bg-[#f8f7f4] py-12 md:py-20">
      <Reveal as="div" className="site-container grid gap-8 md:grid-cols-[1fr_1.2fr] md:gap-12">
        <div className="space-y-4">
          <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Contact Bechedaw</p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">How can we help?</h1>
          <p className="max-w-md leading-7 text-muted-foreground">
            Ask a question about buying or selling, or tell us what happened with a listing.
            Include the listing link if it helps us understand the issue.
          </p>
        </div>
        <ContactForm />
      </Reveal>
    </main>
  )
}
