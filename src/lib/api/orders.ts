import { apiFetch } from "./client"

export interface OrderItemPayload {
  productId?: string
  productName: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export interface CreateOrderPayload {
  customer: {
    name: string
    phone: string
    shippingAddress: {
      street: string
      city: string
      state: string
      country: string
    }
  }
  items: OrderItemPayload[]
  pricing: {
    subtotal: number
    discountAmount?: number
    couponCode?: string
    shippingCost: number
    total: number
  }
  payment: {
    method: "cash_on_delivery" | "bkash" | "nagad" | "rocket" | "card"
  }
  source?: string
}

export interface CreatedOrder {
  _id: string
  orderId: string
  status: string
  createdAt: string
}

export interface TrackOrderResult {
  orderId: string
  status: string
  timeline: { action: string; note?: string; at: string }[]
  shipping: {
    courier?: string
    trackingNumber?: string
    estimatedDelivery?: string
    shippedAt?: string
    deliveredAt?: string
  }
  items: { productName: string; sku?: string; variant?: { color?: string; size?: string }; quantity: number }[]
  createdAt: string
}

export async function createOrder(
  payload: CreateOrderPayload,
): Promise<{ success: boolean; message: string; payload: CreatedOrder }> {
  return apiFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function trackOrder(orderId: string): Promise<{ success: boolean; payload: TrackOrderResult }> {
  return apiFetch(`/api/orders/track/${orderId.toUpperCase()}`)
}
