"use client"

import { useState, type FormEvent } from "react"
import { Package, Phone, Loader2 } from "lucide-react"

interface TrackingSearchProps {
  initialOrderId: string
  onSearch: (orderId: string, phone: string) => void
  loading: boolean
  error: boolean
}

export default function TrackingSearch({
  initialOrderId,
  onSearch,
  loading,
  error,
}: TrackingSearchProps) {
  const [orderId, setOrderId] = useState(initialOrderId)
  const [phone, setPhone] = useState("")
  const [fieldError, setFieldError] = useState("")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!orderId.trim()) {
      setFieldError("Please enter your Order ID")
      return
    }
    setFieldError("")
    onSearch(orderId.trim(), phone.trim())
  }

  return (
    <div className="relative -mt-8 mx-auto max-w-xl rounded-2xl bg-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Package className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. FSL-20260628"
              className={`w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm focus:outline-none transition-colors ${
                fieldError
                  ? "border-red-400 focus:border-red-400"
                  : "border-gray-200 focus:border-brand"
              }`}
            />
          </div>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 01XXXXXXXXX"
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:border-brand transition-colors"
            />
          </div>
        </div>

        {fieldError && <p className="text-xs text-red-500">{fieldError}</p>}

        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-xs text-red-600">
            Order not found. Please check your Order ID and try again.
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-bold text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Searching...
            </>
          ) : (
            "Track Order"
          )}
        </button>
      </form>
    </div>
  )
}