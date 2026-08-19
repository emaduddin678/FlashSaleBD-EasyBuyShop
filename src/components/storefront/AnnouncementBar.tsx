"use client"

import { useEffect, useState } from "react"

const messages = [
  "🔥 Flash Sales — Deals up to 70% OFF",
  "🚚 Free Delivery inside Dhaka on orders above ৳999",
  "⚡ Limited stock — Order now before it's gone!",
]

export default function AnnouncementBar() {
  const [current, setCurrent] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % messages.length)
        setVisible(true)
      }, 400)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div
      style={{ backgroundColor: "#1A1A2E" }}
      className="z-50 w-full px-4 py-2 text-center"
    >
      <p
        className="text-xs font-medium tracking-wide text-white transition-opacity duration-400"
        style={{ opacity: visible ? 1 : 0 }}
      >
        {messages[current]}
      </p>
    </div>
  )
}
