"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { ProductGridSkeleton } from "../ui/Skeleton";
import { featuredProducts, type Product } from "../../lib/mockData";
import { fetchFeaturedProducts } from "../../lib/api/products";
import { colors } from "../../lib/colors";

export default function FeaturedSection() {
  const [products, setProducts] = useState<Product[]>(featuredProducts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchFeaturedProducts(8)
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
    <section
      className="py-10 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: "#F8F9FA" }}
    >
      <div className="max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold" style={{ color: "#1A1A2E" }}>
            ⭐ Featured Products
          </h2>
          <Link href="/shop" className="text-sm font-semibold" style={{ color: colors.brand }}>
            View All →
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                showFeatured
                badgeColor="navy"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
