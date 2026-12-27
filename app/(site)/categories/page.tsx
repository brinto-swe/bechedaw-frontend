import { HomeCategories } from "@/components/home/home-categories"

export const metadata = { title: "All categories | Bechedaw" }

export default function CategoriesPage() {
  return (
    <main>
      <HomeCategories showAll />
    </main>
  )
}
