"use client";

import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { flashSaleProducts } from "../../lib/mockData";
import { colors } from "../../lib/colors";

function useCountdown(initialSecs = 14580) {
  const [secs, setSecs] = useState(initialSecs);

  useEffect(() => {
    const t = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export default function FlashSaleSection() {
  const timer = useCountdown(14580);

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-2xl font-bold" style={{ color: "#1A1A2E" }}>
          ⚡ Flash Sales
        </h2>
        <button className="text-sm font-semibold" style={{ color: colors.brand }}>
          View All →
        </button>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <span className="text-xs text-gray-500">Ends in:</span>
        <span
          className="text-xs font-black tabular-nums px-2 py-0.5 rounded-full text-white"
          style={{ backgroundColor: colors.brand }}
        >
          {timer}
        </span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {flashSaleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
