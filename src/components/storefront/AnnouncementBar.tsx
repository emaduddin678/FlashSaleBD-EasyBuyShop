"use client";

import { useEffect, useState } from "react";

const messages = [
  "🔥 Flash Sales — Deals up to 70% OFF",
  "🚚 Free Delivery inside Dhaka on orders above ৳999",
  "⚡ Limited stock — Order now before it's gone!",
];

export default function AnnouncementBar() {
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % messages.length);
        setVisible(true);
      }, 400);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{ backgroundColor: "#1A1A2E" }}
      className="w-full py-2 px-4 text-center z-50"
    >
      <p
        className="text-white text-xs font-medium tracking-wide transition-opacity duration-400"
        style={{ opacity: visible ? 1 : 0 }}
      >
        {messages[current]}
      </p>
    </div>
  );
}
