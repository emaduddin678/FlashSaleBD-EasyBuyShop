"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { ProductGridSkeleton } from "../ui/Skeleton";
import { flashSaleProducts, type Product } from "../../lib/mockData";
import { fetchFlashSaleProducts } from "../../lib/api/products";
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
  const [products, setProducts] = useState<Product[]>(flashSaleProducts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchFlashSaleProducts(10)
      .then((real) => {
        if (!cancelled && real.length > 0) setProducts(real);
      })
      .catch(() => {
        // backend unavailable — keep the mock fallback already in state
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-2xl font-bold" style={{ color: "#1A1A2E" }}>
          ⚡ Flash Sales
        </h2>
        <Link href="/shop" className="text-sm font-semibold" style={{ color: colors.brand }}>
          View All →
        </Link>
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
      {loading ? (
        <ProductGridSkeleton count={10} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
