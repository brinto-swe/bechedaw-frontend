import {
  Bike,
  BookOpen,
  LampFloor,
  Laptop,
  Palette,
  Shirt,
  type LucideIcon,
} from "lucide-react"

type Category = {
  name: string
  icon: LucideIcon
}

const categories: Category[] = [
  { name: "Electronics", icon: Laptop },
  { name: "Bicycles", icon: Bike },
  { name: "Books", icon: BookOpen },
  { name: "Home & Living", icon: LampFloor },
  { name: "Fashion", icon: Shirt },
  { name: "Hobbies", icon: Palette },
]

export function HomeCategories() {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="site-container scroll-mt-6 pb-10 md:pb-16 lg:pb-20"
    >
      <h2
        id="categories-heading"
        className="mb-6 flex items-center gap-5 text-2xl font-semibold tracking-tight after:h-px after:flex-1 after:bg-border"
      >
        Categories
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-6">
        {categories.map(({ name, icon: Icon }) => (
          <li
            key={name}
            className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl border border-primary/15 bg-primary/5 p-3 text-center text-sm font-semibold"
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-white text-primary">
              <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
            </span>
            {name}
          </li>
        ))}
      </ul>
    </section>
  )
}
