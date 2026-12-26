export type Account = {
  id: string
  name: string
  email: string
  role: "Buyer" | "Seller" | "Admin"
  status: "Active" | "Suspended"
  city: string
  joined: string
}

export const accounts: Account[] = [
  { id: "U01", name: "Nabila Rahman", email: "nabila@example.test", role: "Seller", status: "Active", city: "Dhaka", joined: "2025-09-18" },
  { id: "U02", name: "Arif Hasan", email: "arif@example.test", role: "Buyer", status: "Active", city: "Sylhet", joined: "2025-10-03" },
  { id: "U03", name: "Tania Chowdhury", email: "tania@example.test", role: "Seller", status: "Active", city: "Chattogram", joined: "2025-11-20" },
  { id: "U04", name: "Rafi Ahmed", email: "rafi@example.test", role: "Buyer", status: "Suspended", city: "Dhaka", joined: "2026-01-12" },
  { id: "U05", name: "Farhan Ali", email: "farhan@example.test", role: "Seller", status: "Suspended", city: "Rajshahi", joined: "2026-01-26" },
  { id: "U06", name: "Maya Islam", email: "maya@example.test", role: "Admin", status: "Active", city: "Dhaka", joined: "2025-08-20" },
  { id: "U07", name: "Samira Khan", email: "samira@example.test", role: "Buyer", status: "Active", city: "Khulna", joined: "2026-02-01" },
]

export type Category = { id: string; name: string; description: string }
export const categories: Category[] = [
  { id: "C1", name: "Electronics", description: "Audio, computers and accessories" },
  { id: "C2", name: "Bicycles", description: "Commuter bikes, parts and gear" },
  { id: "C3", name: "Books", description: "Fiction, textbooks and collections" },
  { id: "C4", name: "Home & Living", description: "Furniture, decor and kitchenware" },
  { id: "C5", name: "Fashion", description: "Clothes, shoes and bags" },
  { id: "C6", name: "Hobbies", description: "Photography, music and crafts" },
]

export type Listing = {
  id: string
  title: string
  seller: string
  category: string
  price: number
  status: "Pending" | "Approved" | "Rejected" | "Sold"
  condition: string
  description: string
}
export const listings: Listing[] = [
  { id: "L01", title: "Teak reading chair", seller: "U01", category: "C4", price: 4800, status: "Pending", condition: "Good", description: "Solid wood with a cane seat. A small scratch on the left arm." },
  { id: "L02", title: "35mm film camera", seller: "U03", category: "C6", price: 9200, status: "Pending", condition: "Used", description: "Manual focus camera with a 50mm lens. Light meter needs a battery." },
  { id: "L03", title: "City bicycle", seller: "U01", category: "C2", price: 12500, status: "Approved", condition: "Good", description: "Seven gears and a rear rack. Recently serviced." },
  { id: "L04", title: "Wireless headphones", seller: "U03", category: "C1", price: 3200, status: "Sold", condition: "Like new", description: "Includes a soft case and charging cable." },
  { id: "L05", title: "Canvas tote", seller: "U05", category: "C5", price: 650, status: "Rejected", condition: "Used", description: "Cotton tote with an inside pocket. Photos need replacing." },
  { id: "L06", title: "Paperback collection", seller: "U03", category: "C3", price: 850, status: "Approved", condition: "Good", description: "Five paperbacks with light wear on the covers." },
]

export type Order = {
  id: string
  buyer: string
  seller: string
  item: string
  amount: number
  daysAgo: number
  status: "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled" | "Refunded"
  payment: "Paid" | "Pending" | "Failed" | "Refunded"
  method: "bKash" | "Card" | "Nagad"
}

export const orders: Order[] = [
  { id: "1042", buyer: "U02", seller: "U01", item: "Oak side table", amount: 2900, daysAgo: 0, status: "Pending", payment: "Pending", method: "bKash" },
  { id: "1041", buyer: "U07", seller: "U03", item: "Wireless headphones", amount: 3200, daysAgo: 1, status: "Delivered", payment: "Paid", method: "Card" },
  { id: "1040", buyer: "U02", seller: "U01", item: "Desk lamp", amount: 1900, daysAgo: 2, status: "Shipped", payment: "Paid", method: "Nagad" },
  { id: "1039", buyer: "U07", seller: "U03", item: "Travel bag", amount: 1400, daysAgo: 3, status: "Cancelled", payment: "Failed", method: "Card" },
  { id: "1038", buyer: "U02", seller: "U01", item: "Road bike", amount: 15500, daysAgo: 5, status: "Delivered", payment: "Paid", method: "bKash" },
  { id: "1037", buyer: "U07", seller: "U01", item: "Wooden stool", amount: 1100, daysAgo: 8, status: "Confirmed", payment: "Paid", method: "Card" },
  { id: "1036", buyer: "U02", seller: "U03", item: "Film rolls", amount: 2000, daysAgo: 11, status: "Refunded", payment: "Refunded", method: "Nagad" },
  { id: "1035", buyer: "U07", seller: "U03", item: "Guitar", amount: 6500, daysAgo: 16, status: "Delivered", payment: "Paid", method: "bKash" },
  { id: "1034", buyer: "U02", seller: "U01", item: "Floor lamp", amount: 3400, daysAgo: 22, status: "Delivered", payment: "Paid", method: "Card" },
  { id: "1033", buyer: "U07", seller: "U03", item: "Tripod", amount: 1250, daysAgo: 35, status: "Delivered", payment: "Paid", method: "Nagad" },
  { id: "1032", buyer: "U02", seller: "U01", item: "Bookcase", amount: 7800, daysAgo: 53, status: "Delivered", payment: "Paid", method: "Card" },
  { id: "1031", buyer: "U07", seller: "U03", item: "Turntable", amount: 8400, daysAgo: 76, status: "Delivered", payment: "Paid", method: "bKash" },
]

export type Review = {
  id: string
  order: string
  rating: number
  comment: string
  status: "Published" | "Hidden"
}
export const reviews: Review[] = [
  { id: "R1", order: "1041", rating: 5, comment: "The headphones arrived with the case and cable. Great condition.", status: "Published" },
  { id: "R2", order: "1038", rating: 4, comment: "The bike rides well. The bell needs replacing.", status: "Published" },
  { id: "R3", order: "1035", rating: 2, comment: "One string was missing when the guitar arrived.", status: "Hidden" },
]

export type Report = {
  id: string
  target: string
  reporter: string
  reason: string
  description: string
  status: "Pending" | "Resolved" | "Dismissed"
}
export const reports: Report[] = [
  { id: "F1", target: "City bicycle", reporter: "U02", reason: "Incorrect description", description: "The photo shows a different gear set from the description.", status: "Pending" },
  { id: "F2", target: "Canvas tote", reporter: "U07", reason: "Duplicate listing", description: "The same bag is listed twice under different names.", status: "Resolved" },
  { id: "F3", target: "Paperback collection", reporter: "U02", reason: "Incorrect category", description: "The books might be textbooks. Check the covers.", status: "Dismissed" },
]

export const accountName = (id: string) => accounts.find((account) => account.id === id)?.name ?? id
export const bdt = (amount: number) => `৳${amount.toLocaleString("en-BD")}`
export const dateLabel = (date: Date) => date.toLocaleDateString("en-BD", {
  dateStyle: "medium",
  timeZone: "UTC",
})
export const orderDate = (daysAgo: number) => new Date(Date.UTC(2026, 5, 30 - daysAgo))
export const revenue = (rows: Order[]) => rows.reduce((total, order) =>
  total + (order.payment === "Paid" ? order.amount : 0), 0)
