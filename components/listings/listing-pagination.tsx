import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"

export function ListingPagination({ page, pages, href }: {
  page: number
  pages: number
  href: (page: number) => string
}) {
  if (pages <= 1) return null
  const current = Math.min(page, pages)
  const start = Math.max(1, Math.min(current - 1, pages - 2))
  const numbers = pages <= 5
    ? Array.from({ length: pages }, (_, i) => i + 1)
    : [...new Set([1, start, start + 1, start + 2, pages])]
  const button = "grid size-10 place-items-center rounded-xl border border-[#dfe5df] bg-white font-semibold hover:border-primary focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-primary aria-[current=page]:text-white"

  return (
    <nav aria-label="Listing pages" className="flex flex-wrap items-center justify-center gap-2 pt-3">
      {pages > 5 && current > 1 && (
        <Link href={href(current - 1)} aria-label="Previous page" className={button}>
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      )}
      {numbers.map((number, index) => (
        <div key={number} className="flex items-center gap-2">
          {index > 0 && number > numbers[index - 1] + 1 && <span aria-hidden="true">…</span>}
          <Link href={href(number)} className={button} aria-label={`Page ${number}`}
            aria-current={number === page ? "page" : undefined}>{number}</Link>
        </div>
      ))}
      {pages > 5 && current < pages && (
        <Link href={href(current + 1)} aria-label="Next page" className={button}>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </nav>
  )
}
