import { Reveal } from "@/components/ui/reveal"
export const metadata = { title: "About us | Bechedaw" }

export default function AboutPage() {
  return (
    <main className="bg-[#f8f7f4] py-14 md:py-20">
      <Reveal as="article" className="site-container max-w-3xl">
        <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">The Bechedaw community</p>
        <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight md:text-4xl">
          Good things deserve another story.
        </h1>
        <div className="mt-6 space-y-5 text-base leading-8 text-muted-foreground md:text-lg md:leading-8">
          <p>
            Bechedaw is a community marketplace for secondhand goods across Bangladesh.
            We help people find things they need and pass on the things they’re ready to part with.
          </p>
          <p>
            A chair that no longer fits your room could be just right for someone’s first apartment.
            A book you’ve read twice could become a friend’s favorite. Every exchange gives a useful
            object another chapter.
          </p>
        </div>
      </Reveal>
    </main>
  )
}
