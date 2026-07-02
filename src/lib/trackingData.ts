import { colors } from "./colors"

export type OrderStatus =
  | "order_placed"
  | "payment_confirmed"
  | "being_packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"

export interface TimelineStep {
  key: OrderStatus
  label: string
  description: string
  completed: boolean
  active: boolean
  timestamp?: string
  expectedDate?: string
}

export interface MockOrder {
  orderId: string
  status: OrderStatus
  placedAt: string
  estimatedDelivery: string
  customer: {
    name: string
    phone: string
    address: string
    city: string
  }
  delivery: {
    type: "home" | "pickup"
    speed: "standard" | "express"
    charge: number
    agentName: string
    agentPhone: string
  }
  payment: {
    method: "bkash" | "nagad" | "rocket" | "card" | "cod"
    amount: number
  }
  items: {
    id: number
    name: string
    brand: string
    variant?: string
    quantity: number
    price: number
    originalPrice: number
    image: string
  }[]
  pricing: {
    subtotal: number
    delivery: number
    discount: number
    total: number
  }
  timeline: TimelineStep[]
}

export const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; bg: string; text: string; progress: number }
> = {
  order_placed: { label: "Order Confirmed", bg: colors.navy, text: colors.white, progress: 17 },
  payment_confirmed: { label: "Payment Confirmed", bg: colors.navy, text: colors.white, progress: 33 },
  being_packed: { label: "Being Packed", bg: colors.flash, text: colors.white, progress: 50 },
  shipped: { label: "Shipped", bg: "#2563eb", text: "#fff", progress: 65 },
  out_for_delivery: { label: "Out for Delivery", bg: "#d97706", text: "#fff", progress: 82 },
  delivered: { label: "Delivered", bg: "#16a34a", text: "#fff", progress: 100 },
  cancelled: { label: "Cancelled", bg: colors.brand, text: colors.white, progress: 0 },
}

const STEP_ORDER: OrderStatus[] = [
  "order_placed",
  "payment_confirmed",
  "being_packed",
  "shipped",
  "out_for_delivery",
  "delivered",
]

const STEP_META: Record<
  Exclude<OrderStatus, "cancelled">,
  { label: string; description: string }
> = {
  order_placed: { label: "Order Confirmed", description: "We've received your order" },
  payment_confirmed: {
    label: "Payment Confirmed",
    description: "Your payment has been verified",
  },
  being_packed: { label: "Being Packed", description: "Our team is preparing your items" },
  shipped: { label: "Shipped", description: "Your order has left our warehouse" },
  out_for_delivery: {
    label: "Out for Delivery",
    description: "Your order is on its way to you",
  },
  delivered: { label: "Delivered", description: "Your order has arrived" },
}

function addHours(iso: string, hours: number) {
  return new Date(new Date(iso).getTime() + hours * 60 * 60 * 1000).toISOString()
}

function addDays(iso: string, days: number) {
  return new Date(new Date(iso).getTime() + days * 24 * 60 * 60 * 1000).toISOString()
}

function buildTimeline(status: OrderStatus, placedAt: string): TimelineStep[] {
  if (status === "cancelled") {
    return [
      {
        key: "order_placed",
        ...STEP_META.order_placed,
        completed: true,
        active: false,
        timestamp: addHours(placedAt, 0),
      },
      {
        key: "payment_confirmed",
        ...STEP_META.payment_confirmed,
        completed: true,
        active: false,
        timestamp: addHours(placedAt, 2),
      },
      {
        key: "cancelled",
        label: "Order Cancelled",
        description: "This order has been cancelled",
        completed: true,
        active: true,
        timestamp: addHours(placedAt, 6),
      },
    ]
  }

  const currentIndex = STEP_ORDER.indexOf(status)

  return STEP_ORDER.map((key, i) => {
    const meta = STEP_META[key as Exclude<OrderStatus, "cancelled">]
    if (i < currentIndex || (i === currentIndex && status === "delivered")) {
      return { key, ...meta, completed: true, active: false, timestamp: addHours(placedAt, i * 9) }
    }
    if (i === currentIndex) {
      return { key, ...meta, completed: false, active: true, timestamp: addHours(placedAt, i * 9) }
    }
    return {
      key,
      ...meta,
      completed: false,
      active: false,
      expectedDate: addDays(placedAt, i - currentIndex + 1),
    }
  })
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso))
}

export function formatDateShort(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso))
}

const SAMPLE_ITEMS: MockOrder["items"] = [
  {
    id: 1,
    name: "Premium Cotton Polo Shirt",
    brand: "FlashSales Essentials",
    variant: "Navy / XL",
    quantity: 1,
    price: 799,
    originalPrice: 1200,
    image: "https://picsum.photos/seed/polo-shirt/200/200",
  },
]

export function getMockOrder(orderId: string): MockOrder | null {
  if (!orderId) return null
  const normalizedId = orderId.trim().toUpperCase()
  if (!normalizedId.startsWith("FSL-")) return null

  const hash = normalizedId.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const status: OrderStatus = normalizedId.includes("CANCEL")
    ? "cancelled"
    : STEP_ORDER[hash % STEP_ORDER.length]

  const now = new Date().toISOString()
  const placedAt = addHours(now, -48)
  const estimatedDelivery = addDays(now, 1)

  const subtotal = SAMPLE_ITEMS.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryCharge = 0

  return {
    orderId: normalizedId,
    status,
    placedAt,
    estimatedDelivery,
    customer: {
      name: "Rahim Uddin",
      phone: "01712345678",
      address: "House 24, Road 7, Block C, Bashundhara R/A",
      city: "Dhaka",
    },
    delivery: {
      type: "home",
      speed: "standard",
      charge: deliveryCharge,
      agentName: "Karim Hossain",
      agentPhone: "01898765432",
    },
    payment: {
      method: "bkash",
      amount: subtotal + deliveryCharge,
    },
    items: SAMPLE_ITEMS,
    pricing: {
      subtotal,
      delivery: deliveryCharge,
      discount: 0,
      total: subtotal + deliveryCharge,
    },
    timeline: buildTimeline(status, placedAt),
  }
}

export interface StoredOrder {
  orderId: string
  placedAt: string
  customer: { firstName: string; lastName: string; phone: string }
  delivery: { address: string; city: string; type: "home" | "pickup"; speed: "standard" | "express" }
  payment: { method: MockOrder["payment"]["method"] }
  pricing: { subtotal: number; deliveryCharge: number; discount: number; total: number }
  items: { id: number; name: string; price: number; size?: string; quantity: number }[]
}

// ── Real backend order tracking ──────────────────────────────────────────────
// The public GET /api/orders/track/:orderId endpoint deliberately returns no
// customer PII or pricing (by design — anyone with an order ID can look it
// up). Placeholder "—"/0 values fill the fields it doesn't return, mirroring
// the same constraint Footwear's and FashionHub's own tracking pages hit.

export interface BackendTrackResult {
  orderId: string
  status: string
  timeline: { action: string; note?: string; at: string }[]
  shipping: { estimatedDelivery?: string }
  items: { productName: string; quantity: number }[]
  createdAt: string
}

const BACKEND_TO_DISPLAY_STATUS: Record<string, OrderStatus> = {
  pending: "order_placed",
  confirmed: "payment_confirmed",
  processing: "being_packed",
  shipped: "shipped",
  delivered: "delivered",
  cancelled: "cancelled",
  refunded: "cancelled",
}

export function mapTrackResultToMockOrder(result: BackendTrackResult): MockOrder {
  const status = BACKEND_TO_DISPLAY_STATUS[result.status] ?? "order_placed"
  const estimatedDelivery =
    result.shipping?.estimatedDelivery ?? addDays(result.createdAt, 3)

  return {
    orderId: result.orderId,
    status,
    placedAt: result.createdAt,
    estimatedDelivery,
    customer: { name: "—", phone: "—", address: "—", city: "—" },
    delivery: {
      type: "home",
      speed: "standard",
      charge: 0,
      agentName: "—",
      agentPhone: "—",
    },
    payment: { method: "cod", amount: 0 },
    items: result.items.map((item, i) => ({
      id: i,
      name: item.productName,
      brand: "FlashSale",
      quantity: item.quantity,
      price: 0,
      originalPrice: 0,
      image: `https://picsum.photos/seed/order-item-${i}/200/200`,
    })),
    pricing: { subtotal: 0, delivery: 0, discount: 0, total: 0 },
    timeline: buildTimeline(status, result.createdAt),
  }
}

export function mapStoredOrderToMockOrder(stored: StoredOrder): MockOrder {
  const status: OrderStatus = "order_placed"

  return {
    orderId: stored.orderId,
    status,
    placedAt: stored.placedAt,
    estimatedDelivery: addDays(stored.placedAt, 3),
    customer: {
      name: `${stored.customer.firstName} ${stored.customer.lastName}`.trim(),
      phone: stored.customer.phone,
      address: stored.delivery.address,
      city: stored.delivery.city,
    },
    delivery: {
      type: stored.delivery.type,
      speed: stored.delivery.speed,
      charge: stored.pricing.deliveryCharge,
      agentName: "Karim Hossain",
      agentPhone: "01898765432",
    },
    payment: {
      method: stored.payment.method,
      amount: stored.pricing.total,
    },
    items: stored.items.map((item) => ({
      id: item.id,
      name: item.name,
      brand: "FlashSales",
      variant: item.size,
      quantity: item.quantity,
      price: item.price,
      originalPrice: item.price,
      image: `https://picsum.photos/seed/order-item-${item.id}/200/200`,
    })),
    pricing: {
      subtotal: stored.pricing.subtotal,
      delivery: stored.pricing.deliveryCharge,
      discount: stored.pricing.discount,
      total: stored.pricing.total,
    },
    timeline: buildTimeline(status, stored.placedAt),
  }
}