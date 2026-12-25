import { Bike, BookOpen, Camera, Headphones, type LucideIcon } from "lucide-react"

export type Listing = {
  id: string
  title: string
  priceBdt: number
  condition: "Like new" | "Good" | "Fair"
  location: string
  imageUrl?: string
  imageAlt: string
  icon: LucideIcon
}

export const sampleListings: Listing[] = [
  {
    id: "city-bike",
    title: "City bike",
    priceBdt: 8500,
    condition: "Good",
    location: "Dhanmondi, Dhaka",
    imageUrl: "/images/demo-listings/city-bike.webp",
    imageAlt: "Sage green commuter bicycle with a silver rear rack",
    icon: Bike,
  },
  {
    id: "film-camera",
    title: "35mm film camera",
    priceBdt: 4200,
    condition: "Fair",
    location: "GEC Circle, Chattogram",
    imageUrl: "/images/demo-listings/film-camera.webp",
    imageAlt: "Silver and black film camera with worn metal edges",
    icon: Camera,
  },
  {
    id: "paperback-set",
    title: "Set of five paperbacks",
    priceBdt: 750,
    condition: "Good",
    location: "Zindabazar, Sylhet",
    imageUrl: "/images/demo-listings/paperbacks.webp",
    imageAlt: "Five worn paperbacks stacked with their colored spines facing out",
    icon: BookOpen,
  },
  {
    id: "wireless-headphones",
    title: "Wireless headphones",
    priceBdt: 2800,
    condition: "Like new",
    location: "Boalia, Rajshahi",
    imageUrl: "/images/demo-listings/headphones.webp",
    imageAlt: "Charcoal over-ear headphones with padded ear cups",
    icon: Headphones,
  },
]
