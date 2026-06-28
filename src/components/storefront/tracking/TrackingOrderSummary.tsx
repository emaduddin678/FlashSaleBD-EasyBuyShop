"use client"

import { useState } from "react"
import Image from "next/image"
import { Copy, Check, CreditCard } from "lucide-react"
import type { MockOrder } from "../../../lib/trackingData"
import { colors } from "../../../lib/colors"

interface TrackingOrderSummaryProps {
  orderId: string
  items: MockOrder["items"]
  pricing: MockOrder["pricing"]
  payment: MockOrder["payment"]
}

const PAYMENT_STYLES: Record<
  MockOrder["payment"]["method"],
  { label: string; bg: string; text: string }
> = {
  bkash: { label: "bKash", bg: "#fce4ec", text: "#d6086f" },
  nagad: { label: "Nagad", bg: "#fff1e6", text: "#e8632c" },
  rocket: { label: "Rocket", bg: "#f1e9fb", text: "#6c2bd9" },
  card: { label: "Card", bg: "#e5edff", text: "#1d4ed8" },
  cod: { label: "Cash on Delivery", bg: "#f1f1f1", text: "#4b5563" },
}

export default function TrackingOrderSummary({
  orderId,
  items,
  pricing,
  payment,
}: TrackingOrderSummaryProps) {
  const [copied, setCopied] = useState(false)
  const paymentStyle = PAYMENT_STYLES[payment.method]

  function handleCopy() {
    navigator.clipboard.writeText(orderId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="sticky top-24 overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div className="border-b border-gray-100 p-5">
        <p className="mb-2 text-sm font-bold text-gray-900">Order Summary</p>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold" style={{ color: colors.navy }}>
            {orderId}
          </span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs font-medium text-gray-500 transition-colors hover:text-gray-800"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-green-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      <div className="space-y-4 border-b border-gray-100 p-5">
        {items.map((item) => (
          <div key={item.id} className="flex gap-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-50">
              <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900">
                {item.name}
              </p>
              {item.variant && (
                <p className="mt-0.5 text-xs text-gray-400">Variant: {item.variant}</p>
              )}
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-xs text-gray-500">Qty: {item.quantity}</span>
                <span className="text-sm font-bold" style={{ color: colors.brand }}>
                  ৳{item.price.toLocaleString()}
                </span>
                {item.originalPrice > item.price && (
                  <span className="text-xs text-gray-400 line-through">
                    ৳{item.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5 border-b border-gray-100 p-5 text-sm">
        <div className="flex justify-between text-gray-500">
          <span>Subtotal</span>
          <span>৳{pricing.subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-gray-500">
          <span>Delivery</span>
          <span>{pricing.delivery === 0 ? "FREE" : `৳${pricing.delivery.toLocaleString()}`}</span>
        </div>
        <div className="flex justify-between text-gray-500">
          <span>Discount</span>
          <span>{pricing.discount > 0 ? `-৳${pricing.discount.toLocaleString()}` : "-৳0"}</span>
        </div>
        <div
          className="mt-1 flex justify-between border-t border-gray-100 pt-2 text-base font-black"
          style={{ color: "#1A1A2E" }}
        >
          <span>Total</span>
          <span style={{ color: colors.brand }}>৳{pricing.total.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex items-center justify-between p-5">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
          style={{ backgroundColor: paymentStyle.bg, color: paymentStyle.text }}
        >
          <CreditCard className="h-3.5 w-3.5" />
          {paymentStyle.label}
        </span>
        <span className="text-xs font-medium text-green-600">
          {payment.method === "cod" ? "💵 Pay on delivery" : "✅ Payment confirmed"}
        </span>
      </div>
    </div>
  )
}