"use client"

import { Warehouse, Truck, Home } from "lucide-react"
import { STATUS_CONFIG, type OrderStatus } from "../../../lib/trackingData"
import { colors } from "../../../lib/colors"

interface TrackingMapProps {
  status: OrderStatus
  agentName?: string
  agentPhone?: string
}

export default function TrackingMap({ status, agentName, agentPhone }: TrackingMapProps) {
  const progress = STATUS_CONFIG[status].progress
  const truckPosition = status === "cancelled" ? 0 : Math.min(88, Math.max(6, progress))

  return (
    <div className="rounded-2xl p-5 sm:p-6" style={{ backgroundColor: "#f0f4ff" }}>
      <h3 className="text-sm font-bold text-gray-900 mb-6">Delivery Progress</h3>

      <div className="relative pt-2 pb-8">
        <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white" />
        <div
          className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full transition-all duration-700"
          style={{ width: `${truckPosition}%`, backgroundColor: colors.brand }}
        />

        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-700"
          style={{ left: `${truckPosition}%` }}
        >
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full shadow-md"
            style={{ backgroundColor: colors.navy }}
          >
            <Truck size={18} className="text-white" />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex flex-col items-center gap-1.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm">
              <Warehouse size={16} style={{ color: colors.navy }} />
            </span>
            <span className="text-[11px] font-medium text-gray-600">Warehouse</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <span className="h-8 w-8" />
            <span className="text-[11px] font-medium text-gray-400">In Transit</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm">
              <Home size={16} style={{ color: colors.navy }} />
            </span>
            <span className="text-[11px] font-medium text-gray-600">Your Door</span>
          </div>
        </div>
      </div>

      {status === "out_for_delivery" && agentName && (
        <div className="rounded-xl bg-white p-3 text-center">
          <p className="text-xs text-gray-500">Delivery Agent</p>
          <p className="text-sm font-bold text-gray-900">
            {agentName}
            {agentPhone && <span className="font-normal text-gray-400"> • {agentPhone}</span>}
          </p>
        </div>
      )}
    </div>
  )
}