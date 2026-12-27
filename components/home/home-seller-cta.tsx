import { Reveal } from "@/components/ui/reveal"
export function HomeSellerCta() {
  return (
    <Reveal
      aria-labelledby="seller-heading"
      className="site-container mb-10 rounded-[22px] bg-primary/10 px-6 py-12 text-center sm:px-10 md:mb-16 md:py-16 lg:mb-20"
    >
      <h2
        id="seller-heading"
        className="text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl"
      >
        What’s waiting on <em className="font-serif font-normal text-primary">your shelf?</em>
      </h2>
      <p className="mx-auto mt-4 max-w-xl leading-7 text-pretty text-muted-foreground">
        Give unused items a second life by selling them to someone who’ll put
        them to use.
      </p>
    </Reveal>
  )
}
