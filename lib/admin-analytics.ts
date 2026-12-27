export type AdminAnalytics = {
  lifetime: { users: number; sellers: number; listings: number; orders: number }
  listingStatus: { pending: number; approved: number; rejected: number; sold: number }
  pending: { sellerApplications: number; listings: number; orders: number }
  range: {
    days: number
    startDate: string
    endDate: string
    orderCount: number
    orderStatus: { pending: number; paid: number; superseded: number }
    paidOrderCount: number
    grossSalesBdt: number
    daily: { date: string; orderCount: number; paidOrderCount: number; grossSalesBdt: number }[]
  }
}
