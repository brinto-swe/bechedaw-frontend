import { FeaturedListings } from "@/components/home/featured-listings"
import { HomeCategories } from "@/components/home/home-categories"
import { HomeHero } from "@/components/home/home-hero"

export default function Page() {
  return (
    <main>
      <HomeHero />
      <FeaturedListings />
      <HomeCategories />
    </main>
  )
}
