"use client"

import { Package } from "lucide-react"
import { useState, type ReactNode } from "react"

type ListingImageProps = {
  src?: string
  alt: string
  children?: ReactNode
  thumbnail?: boolean
  shape?: "square" | "card"
}

export function deliveryUrl(src?: string, folder: "listings" | "categories" = "listings") {
  if (!src) return
  const url = URL.parse(src)
  if (!url || url.origin !== "https://res.cloudinary.com" || url.username || url.password) return
  const account = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  if (account && !url.pathname.startsWith(`/${account}/`)) return
  const path = url.pathname.match(/^\/[\w-]+\/image\/upload\/(?:v\d+\/)?bechedaw\/(listings|categories)\/[\w-]+\.(?:jpe?g|png|webp)$/i)
  if (path?.[1] !== folder) return
  return url.href
}

export function ListingImage({ src, alt, children, thumbnail = false, shape }: ListingImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const url = deliveryUrl(src)

  return (
    <div className={`relative grid place-items-center overflow-hidden bg-primary/10 text-primary ${
      thumbnail ? "size-16 shrink-0 rounded-lg" : shape === "square" ? "aspect-square" : shape === "card" ? "aspect-[6/5]" : "aspect-[4/3]"
    }`}>
      {url && url !== failedSrc ? (
        // Delivery URLs are validated above and loaded directly by the browser.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={alt}
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
          onError={() => setFailedSrc(url)}
        />
      ) : (
        children ?? <Package aria-hidden="true" className={thumbnail ? "size-7" : "size-14"} />
      )}
    </div>
  )
}
