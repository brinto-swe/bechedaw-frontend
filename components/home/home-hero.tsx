import { MapPin } from "lucide-react"

export function HomeHero() {
  return (
    <section className="border-b border-primary/15 bg-primary/5">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:px-8 md:grid-cols-[3fr_2fr] md:items-end md:gap-10 md:py-16">
        <h1 className="text-[clamp(2.75rem,11vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.055em] md:text-[clamp(3.5rem,6.8vw,5.5rem)]">
          Find it{" "}
          <em className="block font-serif font-normal tracking-tight text-primary">
            secondhand.
          </em>
        </h1>
        <div className="max-w-sm border-t border-primary/25 pt-5 md:border-t-0 md:border-l md:py-1 md:pl-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <MapPin className="size-4" aria-hidden="true" />
            Bangladesh
          </p>
          <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground lg:text-lg">
            Buy and sell used goods, from the books on your shelf to the bike
            you’ve outgrown.
          </p>
        </div>
      </div>
    </section>
  )
}
