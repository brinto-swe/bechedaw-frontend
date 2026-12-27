import { FeaturedListings, LatestListings } from "@/components/home/featured-listings"
import { HomeCategories } from "@/components/home/home-categories"
import { HomeCommunity } from "@/components/home/home-community"
import { HomeHero } from "@/components/home/home-hero"
import { HomeHowItWorks } from "@/components/home/home-how-it-works"
import { HomeReviews } from "@/components/home/home-reviews"
import { HomeSellerCta } from "@/components/home/home-seller-cta"

export default function Page() {
  return (
    <main className="flow-root bg-[#f8f7f4]">
      <HomeHero />
      <LatestListings />
      <FeaturedListings />
      <HomeCategories />
      <HomeHowItWorks />
      <HomeCommunity />
      <HomeReviews />
      <HomeSellerCta />
    </main>
  )
}
