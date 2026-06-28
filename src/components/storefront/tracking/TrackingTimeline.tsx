"use client"

import { Check } from "lucide-react"
import { formatDateTime, formatDateShort, type TimelineStep } from "../../../lib/trackingData"
import { cn } from "../../../lib/utils"
import { colors } from "../../../lib/colors"

interface TrackingTimelineProps {
  timeline: TimelineStep[]
}

export default function TrackingTimeline({ timeline }: TrackingTimelineProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
      <h3 className="text-sm font-bold text-gray-900 mb-5">Order Timeline</h3>
      <ol>
        {timeline.map((step, i) => {
          const isLast = i === timeline.length - 1
          return (
            <li key={step.key} className="relative pb-8 last:pb-0">
              {!isLast && (
                <span
                  className="absolute left-[13px] top-7 bottom-0 w-[2px]"
                  style={{ backgroundColor: step.completed ? colors.brand : "#e5e7eb" }}
                />
              )}
              <div className="flex gap-3">
                <span
                  className={cn(
                    "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                    step.completed && "bg-brand",
                    step.active && !step.completed && "bg-navy",
                    !step.completed && !step.active && "border-2 border-gray-200 bg-gray-50"
                  )}
                >
                  {step.completed ? (
                    <Check className="h-4 w-4 text-white" />
                  ) : step.active ? (
                    <span className="h-2.5 w-2.5 rounded-full bg-white animate-pulse" />
                  ) : null}
                </span>
                <div
                  className={cn(
                    "flex-1 -mt-1 rounded-xl px-3 py-2",
                    step.active && "border-l-2 border-navy bg-[#f7f8fc] shadow-sm"
                  )}
                >
                  <p className="text-sm font-bold text-gray-900">{step.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>
                  {(step.timestamp || step.expectedDate) && (
                    <p
                      className="text-xs font-medium mt-1"
                      style={{ color: step.completed ? "#16a34a" : "#9ca3af" }}
                    >
                      {step.timestamp
                        ? formatDateTime(step.timestamp)
                        : `Expected: ${formatDateShort(step.expectedDate as string)}`}
                    </p>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}