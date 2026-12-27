import { Reveal } from "@/components/ui/reveal"
import { ArrowRight, BadgeCheck, CircleCheck, HeartHandshake, Wallet } from "lucide-react"
import Link from "next/link"

const goals = [
  {
    title: "Seller approval",
    description: "Admins review seller applications.",
    icon: BadgeCheck,
  },
  {
    title: "Listing moderation",
    description: "Listings are reviewed before publication.",
    icon: CircleCheck,
  },
  {
    title: "Clear payments",
    description: "Show the full price and any fees before a buyer agrees to pay.",
    icon: Wallet,
  },
  {
    title: "Community reviews",
    description: "Buyers can review completed purchases.",
    icon: HeartHandshake,
  },
]

export function HomeCommunity() {
  return (
    <Reveal
      id="about"
      aria-labelledby="community-heading"
      className="bg-[#e7f1eb] py-12 md:py-16"
    >
      <div className="site-container grid items-center gap-8 md:grid-cols-2 lg:gap-14">
        <div>
          <p className="mb-3 text-xs font-bold tracking-[0.16em] text-primary uppercase">A better way to buy and sell</p>
          <h2 id="community-heading" className="text-3xl leading-tight font-bold tracking-tight lg:text-4xl">
            More than a marketplace.<br />A community.
          </h2>
          <p className="mt-5 max-w-md leading-7 text-muted-foreground">
            Bechedaw brings people across Bangladesh together to pass on the things they no longer use.
            A book you’ve finished could be someone else’s next favorite.
          </p>
          <Link href="/about" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            Get to know us <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {goals.map(({ title, description, icon: Icon }) => (
            <li key={title} className="rounded-[1.25rem] bg-white p-5">
              <Icon aria-hidden="true" className="mb-3 size-6 text-primary" strokeWidth={1.75} />
              <h3 className="font-bold tracking-tight">{title}</h3>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  )
}
