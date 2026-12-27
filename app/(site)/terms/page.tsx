import { Reveal } from "@/components/ui/reveal"
import Link from "next/link"

export const metadata = { title: "Terms | Bechedaw" }

export default function TermsPage() {
  return (
    <main className="bg-[#f8f7f4] py-14 md:py-20">
      <Reveal as="article" className="site-container max-w-3xl">
        <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Bechedaw project demo</p>
        <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight md:text-4xl">Terms of use</h1>
        <div className="mt-6 space-y-6 text-base leading-7 text-muted-foreground md:text-lg md:leading-8">
          <section>
            <h2 className="mb-2 font-semibold text-foreground">Accounts and selling</h2>
            <p>
              Buyers can place orders. If you chose Sell when registering, you can apply to become a Seller
              from your Buyer dashboard. Include your business name, description and one supporting document.
              An Admin reviews the application. Approval changes your role to Seller.
            </p>
          </section>
          <section>
            <h2 className="mb-2 font-semibold text-foreground">Listing approval</h2>
            <p>
              Sellers submit listings for Admin review. Only approved listings from active Sellers appear in Browse.
              Changing details such as the price or description sends the listing back for review and closes
              existing unpaid orders for it.
            </p>
          </section>
          <section>
            <h2 className="mb-2 font-semibold text-foreground">Payments and delivery</h2>
            <p>
              Checkout uses the SSLCommerz sandbox for test payments only. After payment is verified,
              the Seller marks the order shipped. The Buyer marks it delivered after receiving the item.
            </p>
          </section>
          <section>
            <h2 className="mb-2 font-semibold text-foreground">Reviews</h2>
            <p>
              Buyers can leave one review per delivered order with verified payment. A comment can appear
              on the homepage without your name if you opt in and an Admin approves it.
              You can withdraw consent from the order details.
            </p>
          </section>
          <section>
            <h2 className="mb-2 font-semibold text-foreground">Questions or listing issues</h2>
            <p>
              Use the <Link href="/contact" className="font-semibold text-primary underline underline-offset-4">Contact page</Link>
              {" "}to ask about buying or selling. Include the listing link when reporting an issue.
            </p>
          </section>
        </div>
      </Reveal>
    </main>
  )
}
