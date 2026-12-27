import { Reveal } from "@/components/ui/reveal"
import { ArrowDown, MapPin } from "lucide-react"
import Image from "next/image"

import { Button } from "@/components/ui/button"

export function HomeHero() {
  return (
    <Reveal className="site-container relative isolate mt-5 overflow-hidden rounded-[22px] bg-(--hero-surface) [--hero-surface:#dfede5] sm:mt-6">
      <div className="px-6 py-9 sm:px-10 md:py-14 lg:px-16 lg:py-24">
        <div className="md:w-1/2">
          <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-primary uppercase">
            <MapPin className="size-4" aria-hidden="true" />
            Secondhand in Bangladesh
          </p>
          <h1 className="mt-6 text-[clamp(2.25rem,10vw,3.75rem)] leading-[1.08] font-bold tracking-[-0.055em] md:text-[clamp(2.5rem,4.8vw,3.75rem)]">
            Find it{" "}
            <em className="block font-serif font-normal tracking-tight text-primary">
              secondhand.
            </em>
          </h1>
          <p className="mt-5 max-w-sm text-base leading-7 text-pretty text-muted-foreground">
            Buy and sell used goods, from the books on your shelf to the bike
            you’ve outgrown.
          </p>
          <Button
            render={<a href="#latest-listings" />}
            nativeButton={false}
            size="lg"
            className="mt-7 h-12 gap-3 rounded-full px-6 font-semibold"
          >
            View latest listings
            <ArrowDown aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div className="relative aspect-[3/2] sm:aspect-video md:absolute md:inset-y-0 md:right-0 md:-z-10 md:aspect-auto md:w-[61%]">
        <Image
          src="/images/banners/home-hero.webp"
          alt="Sunlit Bangladeshi living room with a cane armchair, used books and a film camera"
          fill
          sizes="(min-width: 1304px) 756px, (min-width: 768px) 61vw, 100vw"
          fetchPriority="high"
          className="object-cover [mask-image:linear-gradient(to_bottom,transparent,black_20%)] md:[mask-image:linear-gradient(to_right,transparent,black_75%)]"
        />
      </div>
    </Reveal>
  )
}
