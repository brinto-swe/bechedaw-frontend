"use client"

import { Shapes } from "lucide-react"
import { useState } from "react"
import { deliveryUrl } from "./listing-image"

const photos = new Map([
  ["electronics", "/images/categories/electronics.webp"],
  ["furniture", "/images/categories/furniture.webp"],
  ["vehicles", "/images/demo-listings/city-bike.webp"],
  ["bicycles", "/images/demo-listings/city-bike.webp"],
  ["books", "/images/demo-listings/paperbacks.webp"],
  ["fashion", "/images/categories/fashion.webp"],
  ["home-appliances", "/images/categories/home-appliances.webp"],
  ["home-living", "/images/categories/home-appliances.webp"],
  ["mobiles", "/images/categories/mobiles.webp"],
  ["sports", "/images/categories/sports.webp"],
  ["hobbies", "/images/demo-listings/film-camera.webp"],
])

export function CategoryImage({ slug, imageUrl }: { slug: string; imageUrl?: string }) {
  const [failed, setFailed] = useState<string>()
  const uploaded = deliveryUrl(imageUrl, "categories")
  const src = uploaded && uploaded !== failed ? uploaded : photos.get(slug)
  return (
    <span className="grid size-full place-items-center overflow-hidden rounded-full bg-primary/10 text-primary">
      {src && src !== failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" className="size-full object-cover" onError={() => setFailed(src)} />
      ) : <Shapes aria-hidden="true" className="size-6" />}
    </span>
  )
}
