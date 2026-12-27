export type Fulfillment = {
  fulfillmentStatus: "confirmed" | "shipped" | "delivered" | null
  confirmedAt: string | null
  shippedAt: string | null
  deliveredAt: string | null
}

export function fulfillmentLabel(status: Fulfillment["fulfillmentStatus"]) {
  return status ? status[0].toUpperCase() + status.slice(1) : null
}
