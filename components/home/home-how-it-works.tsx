import { MessageSquareText, ReceiptText, Search, UserPlus } from "lucide-react"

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
    icon: ReceiptText,
  },
  {
    title: "Leave a review",
    description: "Once you have the item, share how it matched the listing and how the sale went.",
    icon: MessageSquareText,
  },
]

export function HomeHowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="site-container pb-10 md:pb-16 lg:pb-20"
    >
      <h2
        id="how-it-works-heading"
        className="mb-6 flex items-center gap-5 text-2xl font-semibold tracking-tight after:h-px after:flex-1 after:bg-border"
      >
        How it works
      </h2>
      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
        {steps.map(({ title, description, icon: Icon }, index) => (
          <li key={title} className="rounded-xl border border-border bg-white p-5">
            <div className="mb-5 flex items-center justify-between text-primary">
              <span className="grid size-11 place-items-center rounded-xl bg-primary/10">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
              </span>
              <span aria-hidden="true" className="font-mono text-sm font-medium">
                0{index + 1}
              </span>
            </div>
            <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
