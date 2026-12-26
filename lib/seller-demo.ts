export type SellerOrder = {
  id: string
  title: string
  customer: string
  amount: number
  daysAgo: number
  status: "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled"
  method: "bKash" | "Nagad" | "Card"
  city: string
}

export const sales: SellerOrder[] = [
  { id: "ORD-241", title: "Reading lamp", customer: "Akash Roy", amount: 1800, daysAgo: 0, status: "Pending", method: "bKash", city: "Dhaka" },
  { id: "ORD-240", title: "Canvas backpack", customer: "Rumi Ali", amount: 1200, daysAgo: 1, status: "Delivered", method: "Card", city: "Sylhet" },
  { id: "ORD-239", title: "Travel tripod", customer: "Jannat Khan", amount: 2600, daysAgo: 2, status: "Shipped", method: "Nagad", city: "Dhaka" },
  { id: "ORD-238", title: "Wooden desk", customer: "Sadia Islam", amount: 6500, daysAgo: 4, status: "Delivered", method: "bKash", city: "Khulna" },
  { id: "ORD-237", title: "Desk organizer", customer: "Mahir Alam", amount: 800, daysAgo: 6, status: "Confirmed", method: "Card", city: "Dhaka" },
  { id: "ORD-236", title: "Shelf brackets", customer: "Khalid Hasan", amount: 450, daysAgo: 9, status: "Cancelled", method: "Nagad", city: "Rajshahi" },
  { id: "ORD-235", title: "Film camera", customer: "Rafi Ahmed", amount: 9100, daysAgo: 12, status: "Delivered", method: "Card", city: "Chattogram" },
  { id: "ORD-234", title: "Table fan", customer: "Sana Begum", amount: 2400, daysAgo: 18, status: "Delivered", method: "bKash", city: "Dhaka" },
  { id: "ORD-233", title: "Commuter bike", customer: "Riad Khan", amount: 12500, daysAgo: 25, status: "Delivered", method: "Nagad", city: "Dhaka" },
  { id: "ORD-232", title: "Music stand", customer: "Zara Akter", amount: 1600, daysAgo: 40, status: "Delivered", method: "Card", city: "Barishal" },
  { id: "ORD-231", title: "Bedside table", customer: "Tanvir Hossain", amount: 4100, daysAgo: 72, status: "Delivered", method: "bKash", city: "Sylhet" },
]

export const purchases: SellerOrder[] = [
  { id: "ORD-483", title: "Ceramic vase", customer: "Samira Haque", amount: 950, daysAgo: 3, status: "Shipped", method: "Nagad", city: "Dhaka" },
  { id: "ORD-471", title: "Paperbacks", customer: "Nayeem Ali", amount: 700, daysAgo: 14, status: "Delivered", method: "bKash", city: "Dhaka" },
]

type SellerReview = {
  orderId: string
  buyer: string
  title: string
  rating: 1 | 2 | 3 | 4 | 5
  comment: string
  daysAgo: number
}

export const reviews: SellerReview[] = [
  { orderId: "ORD-240", buyer: "Rumi Ali", title: "Canvas backpack", rating: 5, comment: "The straps were in great shape and the bag arrived on time.", daysAgo: 0 },
  { orderId: "ORD-238", buyer: "Sadia Islam", title: "Wooden desk", rating: 4, comment: "Sturdy desk. The seller helped me arrange pickup.", daysAgo: 3 },
  { orderId: "ORD-235", buyer: "Rafi Ahmed", title: "Film camera", rating: 5, comment: "The camera works perfectly. I appreciated the tips on loading film.", daysAgo: 10 },
  { orderId: "ORD-234", buyer: "Sana Begum", title: "Table fan", rating: 3, comment: "The fan works, but it’s louder than I expected.", daysAgo: 16 },
]

export const bdt = (amount: number) => `৳${amount.toLocaleString("en-BD")}`
export const demoDate = (daysAgo: number) => new Date(Date.UTC(2026, 5, 30 - daysAgo))
export const dateLabel = (daysAgo: number) => demoDate(daysAgo).toLocaleDateString("en-BD", {
  dateStyle: "medium",
  timeZone: "UTC",
})
export const delivered = sales.filter((order) => order.status === "Delivered")
export const totalEarnings = (orders: SellerOrder[]) => orders.reduce((total, order) => total + order.amount, 0)
