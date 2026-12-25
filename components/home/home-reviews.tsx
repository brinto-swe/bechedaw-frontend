import { Star } from "lucide-react"

type Review = {
  firstName: string
  rating: 1 | 2 | 3 | 4 | 5
  quote: string
}

const reviews: Review[] = [
  {
    firstName: "Nila",
    rating: 5,
    quote: "The seller measured the bike frame for me. It fits perfectly, and I ride it to class every morning.",
  },
  {
    firstName: "Rafi",
    rating: 4,
    quote: "Pickup took an extra day, but the camera came with a roll of film so I could try it right away.",
  },
  {
    firstName: "Mira",
    rating: 5,
    quote: "I sold my old paperbacks to a student who was looking for the whole set for her book club.",
  },
]

export function HomeReviews() {
  return (
    <section
      aria-labelledby="sample-reviews"
      className="site-container pb-10 md:pb-16 lg:pb-20"
    >
      <h2
        id="sample-reviews"
        className="mb-6 flex items-center gap-5 text-2xl font-semibold tracking-tight after:h-px after:flex-1 after:bg-border"
      >
        Sample reviews
      </h2>
      <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {reviews.map(({ firstName, rating, quote }) => (
          <li
            key={firstName}
            className="flex flex-col rounded-xl border border-border bg-white p-6"
          >
            <div className="flex gap-1 text-primary">
              <span className="sr-only">{rating} out of 5 stars</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  aria-hidden="true"
                  className="size-4"
                  fill={star <= rating ? "currentColor" : "none"}
                />
              ))}
            </div>
            <blockquote className="my-5 flex-1 leading-7 text-muted-foreground">
              “{quote}”
            </blockquote>
            <p className="border-t border-primary/15 pt-4 text-sm font-semibold text-primary">
              {firstName}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
