import { Reveal } from "@/components/ui/reveal"
import { PackageCheck, ShieldCheck, Search, UserPlus } from "lucide-react"

const steps = [
  {
    title: "Create an account",
    description: "Sign up and add a name so buyers and sellers know who they’re talking to.",
    icon: UserPlus,
  },
  {
    title: "Browse or list an item",
    description: "Search for what you need, or post a photo, a price and a description of your item.",
    icon: Search,
  },
  {
    title: "Complete the purchase",
    description: "Confirm the price with the seller, agree on pickup or delivery and pay for the item.",
    icon: ShieldCheck,
  },
  {
    title: "Leave a review",
    description: "Once you have the item, share how it matched the listing and how the sale went.",
    icon: PackageCheck,
  },
]

export function HomeHowItWorks() {
  return (
    <Reveal
      aria-labelledby="how-it-works-heading"
      className="site-container py-12 text-center md:py-20"
    >
      <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">How it works</p>
      <h2 id="how-it-works-heading" className="mt-2 text-3xl font-bold tracking-tight">Good things go around</h2>
      <p className="mt-2 text-muted-foreground">Four steps to give a secondhand item a new home.</p>
      <ol className="mt-10 grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ title, description, icon: Icon }, index) => (
          <li key={title} className="mx-auto max-w-60">
            <div className="relative mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
              <span aria-hidden="true" className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-[#f5bc57] text-xs font-bold text-foreground">{index + 1}</span>
            </div>
            <h3 className="font-bold tracking-tight">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </li>
        ))}
      </ol>
    </Reveal>
  )
}
