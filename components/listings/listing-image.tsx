"use client"

import Image from "next/image"
import { useState, type ReactNode } from "react"

type ListingImageProps = {
  src?: string
  alt: string
  children: ReactNode
}

export function ListingImage({ src, alt, children }: ListingImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>()

  return (
    <div className="relative grid aspect-[4/3] place-items-center bg-primary/10 text-primary">
      {src && src !== failedSrc ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1152px) 257px, (min-width: 1024px) calc(25vw - 31px), (min-width: 640px) calc(50vw - 42px), calc(100vw - 40px)"
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        children
      )}
    </div>
  )
}
