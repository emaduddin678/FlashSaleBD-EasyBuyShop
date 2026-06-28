"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

const FAQS = [
  {
    q: "How long does delivery take in Dhaka?",
    a: "Standard delivery within Dhaka takes 1–3 business days. Outside Dhaka, 3–5 days.",
  },
  {
    q: "Can I change my delivery address after placing the order?",
    a: "Contact us within 1 hour of placing the order via WhatsApp or phone.",
  },
  {
    q: "What if I'm not home during delivery?",
    a: "Our agent will call you before arriving. If unavailable, they'll attempt delivery again the next day.",
  },
  {
    q: "How do I return or exchange an item?",
    a: "We offer 7-day easy returns. Use the Return button on your order or contact support.",
  },
  {
    q: "Which payment methods are accepted?",
    a: "bKash, Nagad, Rocket, debit/credit card, and Cash on Delivery (COD).",
  },
]

export default function TrackingFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h2 className="mb-8 text-center text-xl font-black sm:text-2xl" style={{ color: "#1A1A2E" }}>
        Frequently Asked Questions
      </h2>
      <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white">
        {FAQS.map((faq, i) => {
          const isOpen = openIndex === i
          return (
            <div key={faq.q}>
              <button
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="text-sm font-semibold text-gray-900">{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              <div
                className="overflow-hidden transition-all duration-300"
                style={{ maxHeight: isOpen ? "200px" : "0px" }}
              >
                <p className="px-5 pb-4 text-sm leading-relaxed text-gray-500">{faq.a}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}