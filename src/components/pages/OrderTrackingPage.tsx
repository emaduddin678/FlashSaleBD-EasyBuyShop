"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Copy, Check, Package, MapPin, Phone, Truck as TruckIcon } from "lucide-react"
import AnnouncementBar from "../storefront/AnnouncementBar"
import Navbar from "../storefront/Navbar"
import Footer from "../storefront/Footer"
import TrackingSearch from "../storefront/tracking/TrackingSearch"
import TrackingTimeline from "../storefront/tracking/TrackingTimeline"
import TrackingMap from "../storefront/tracking/TrackingMap"
import TrackingOrderSummary from "../storefront/tracking/TrackingOrderSummary"
import TrackingFAQ from "../storefront/tracking/TrackingFAQ"
import { trackOrder } from "../../lib/api/orders"
import {
  STATUS_CONFIG,
  mapStoredOrderToMockOrder,
  mapTrackResultToMockOrder,
  formatDateShort,
  type MockOrder,
  type StoredOrder,
} from "../../lib/trackingData"

export default function OrderTrackingPage() {
  const searchParams = useSearchParams()
  const [initialOrderId] = useState(() => searchParams.get("orderId") ?? "")

  const [order, setOrder] = useState<MockOrder | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (initialOrderId) {
      doSearch(initialOrderId, "")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function doSearch(orderId: string, phone: string) {
    setLoading(true)
    setError(false)
    setSearched(true)

    let result: MockOrder | null = null

    // Same-session lookup first — the order was just placed in this browser,
    // so sessionStorage has the full detail (including PII/pricing) the
    // public tracking endpoint below deliberately omits.
    try {
      const raw = sessionStorage.getItem("lastOrder")
      if (raw) {
        const stored = JSON.parse(raw) as StoredOrder
        const idMatches = stored.orderId?.toUpperCase() === orderId.trim().toUpperCase()
        const phoneMatches = !phone || stored.customer.phone === phone
        if (idMatches && phoneMatches) {
          result = mapStoredOrderToMockOrder(stored)
        }
      }
    } catch {
      result = null
    }

    if (!result) {
      try {
        const { payload } = await trackOrder(orderId.trim())
        result = mapTrackResultToMockOrder(payload)
      } catch {
        result = null
      }
    }

    setLoading(false)
    setOrder(result)
    setError(!result)
  }

  function handleReset() {
    setOrder(null)
    setError(false)
    setSearched(false)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA]">
      <AnnouncementBar />
      <Navbar />

      <main className="flex-1">
        <section className="bg-navy">
          <div className="mx-auto max-w-3xl px-4 py-14 text-center text-white sm:py-16">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <TruckIcon className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-black sm:text-3xl">Track Your Order</h1>
            <p className="mt-2 text-sm text-white/70">
              Enter your Order ID below to see real-time delivery status
            </p>
          </div>
        </section>

        <div className="px-4">
          <TrackingSearch
            initialOrderId={initialOrderId}
            onSearch={doSearch}
            loading={loading}
            error={error}
          />
        </div>

        <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
          {!searched && !loading && <EmptyState />}

          {loading && <LoadingSkeleton />}

          {!loading && searched && error && <ErrorState onRetry={handleReset} />}

          {!loading && order && (
            <>
              <StatusHeader order={order} />

              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                  <TrackingMap
                    status={order.status}
                    agentName={order.delivery.agentName}
                    agentPhone={order.delivery.agentPhone}
                  />
                  <TrackingTimeline timeline={order.timeline} />
                  <DeliveryDetails order={order} />
                </div>
                <div>
                  <TrackingOrderSummary
                    orderId={order.orderId}
                    items={order.items}
                    pricing={order.pricing}
                    payment={order.payment}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <TrackingFAQ />
      <Footer />
    </div>
  )
}

function StatusHeader({ order }: { order: MockOrder }) {
  const [copied, setCopied] = useState(false)
  const config = STATUS_CONFIG[order.status]
  const rangeStart = formatDateShort(order.estimatedDelivery)
  const rangeEnd = formatDateShort(
    new Date(new Date(order.estimatedDelivery).getTime() + 2 * 24 * 60 * 60 * 1000).toISOString()
  )

  function handleCopy() {
    navigator.clipboard.writeText(order.orderId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900">{order.orderId}</span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs text-gray-400 transition-colors hover:text-gray-700"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-green-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied && <span className="text-green-600">Copied!</span>}
          </button>
        </div>
        <span
          className="rounded-full px-3 py-1 text-xs font-bold"
          style={{ backgroundColor: config.bg, color: config.text }}
        >
          {config.label}
        </span>
      </div>

      {order.status !== "cancelled" && (
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs text-gray-500">
              Estimated delivery: {rangeStart} – {rangeEnd}
            </span>
            <span className="text-xs font-bold text-navy">{config.progress}% Complete</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-2 rounded-full bg-navy transition-all duration-700"
              style={{ width: `${config.progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function DeliveryDetails({ order }: { order: MockOrder }) {
  const whatsappMessage = encodeURIComponent(`Hi, I'd like an update on my order ${order.orderId}`)
  const whatsappNumber = `880${order.delivery.agentPhone.replace(/^0/, "")}`

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
            Deliver To
          </p>
          <p className="text-sm font-semibold text-gray-900">{order.customer.name}</p>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-gray-500">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
            {order.customer.address}, {order.customer.city}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
            <Phone className="h-4 w-4 text-gray-400" />
            {order.customer.phone}
          </p>
        </div>
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
            Delivery Method
          </p>
          <p className="text-sm text-gray-700">
            {order.delivery.speed === "express" ? "Express Delivery" : "Standard Delivery"}
          </p>
          <p className="mt-1 text-sm text-gray-700">
            Charge: {order.delivery.charge === 0 ? "FREE" : `৳${order.delivery.charge}`}
          </p>
          <p className="mt-1 text-sm text-gray-700">
            Expected: {formatDateShort(order.estimatedDelivery)}
          </p>
        </div>
      </div>

      {order.status === "out_for_delivery" && (
        <div className="mt-5 rounded-xl border border-green-100 bg-green-50 p-4">
          <p className="text-sm font-semibold text-green-700">
            🛵 Your delivery agent is on the way!
          </p>
          <p className="mt-1 text-sm text-gray-600">{order.delivery.agentName}</p>
          <div className="mt-3 flex gap-2">
            <a
              href={`tel:${order.delivery.agentPhone}`}
              className="flex-1 rounded-lg border border-green-200 bg-white py-2 text-center text-xs font-semibold text-green-700"
            >
              📞 Call Agent
            </a>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-lg border border-green-200 bg-white py-2 text-center text-xs font-semibold text-green-700"
            >
              💬 WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
        <Package className="h-7 w-7 text-gray-400" />
      </div>
      <p className="text-sm text-gray-500">Enter your order ID above to see tracking details.</p>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6">
        <div className="h-4 w-32 rounded bg-gray-100" />
        <div className="h-2 w-full rounded-full bg-gray-100" />
      </div>
      <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-6">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-12 rounded bg-gray-100" />
        ))}
      </div>
    </div>
  )
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-red-100 bg-white px-6 py-12 text-center">
      <p className="text-lg font-bold text-gray-900">Order not found</p>
      <p className="mt-1 text-sm text-gray-500">
        We couldn&apos;t find an order matching that ID. Please double-check and try again.
      </p>
      <button
        onClick={onRetry}
        className="mt-5 rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white transition-all hover:opacity-90"
      >
        Try Again
      </button>
    </div>
  )
}