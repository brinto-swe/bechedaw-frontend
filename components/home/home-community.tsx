import { BadgeCheck, ClipboardCheck, MessagesSquare, Wallet } from "lucide-react"

const goals = [
  {
    title: "Seller verification",
    description: "Help buyers recognize sellers who have confirmed their identity.",
    icon: BadgeCheck,
  },
  {
    title: "Listing moderation",
    description: "Review flagged listings and address misleading photos or descriptions.",
    icon: ClipboardCheck,
  },
  {
    title: "Clear payments",
    description: "Show the full price and any fees before a buyer agrees to pay.",
    icon: Wallet,
  },
  {
    title: "Community reviews",
    description: "Give buyers and sellers a place to share feedback after a sale.",
    icon: MessagesSquare,
  },
]

export function HomeCommunity() {
  return (
    <section
      id="about"
      aria-labelledby="community-heading"
      className="site-container grid gap-6 pb-10 md:grid-cols-2 md:gap-10 md:pb-16 lg:gap-16 lg:pb-20"
    >
      <div className="flex flex-col justify-center rounded-[22px] bg-primary/10 p-6 sm:p-10 lg:p-14">
        <h2
          id="community-heading"
          className="max-w-md text-3xl leading-tight font-semibold tracking-tight lg:text-4xl"
        >
          A marketplace built on <em className="font-serif font-normal text-primary">trust</em>
        </h2>
        <p className="mt-5 max-w-md leading-7 text-muted-foreground">
          Bechedaw brings people across Bangladesh together to buy and sell
          secondhand goods. These are our goals for making each exchange clearer
          and more reliable.
        </p>
      </div>
      <ul className="divide-y divide-border">
        {goals.map(({ title, description, icon: Icon }) => (
          <li key={title} className="flex items-start gap-4 py-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
            </span>
            <div>
              <h3 className="font-semibold tracking-tight">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
