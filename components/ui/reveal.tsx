"use client"

import { motion, useReducedMotion } from "motion/react"
import type { ComponentPropsWithoutRef } from "react"

const elements = { section: motion.section, article: motion.article, div: motion.div, main: motion.main }
const entrance = { opacity: [0.9, 1], y: [8, 0] }
const transition = { duration: 0.28, ease: "easeOut" } as const

export function Reveal({ as = "section", children, className, id, "aria-labelledby": labelledBy }: {
  as?: keyof typeof elements
} & Pick<ComponentPropsWithoutRef<"section">, "children" | "className" | "id" | "aria-labelledby">) {
  const Element = elements[as]
  const reduced = useReducedMotion()
  return (
    <Element data-reveal className={className} id={id} aria-labelledby={labelledBy} initial={false}
      whileInView={reduced ? undefined : entrance} viewport={{ once: true }} transition={transition}>
      {children}
    </Element>
  )
}
