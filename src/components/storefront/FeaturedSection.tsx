"use client";

import ProductCard from "./ProductCard";
import { featuredProducts } from "../../lib/mockData";
import { colors } from "../../lib/colors";

export default function FeaturedSection() {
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
          <button className="text-sm font-semibold" style={{ color: colors.brand }}>
            View All →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showFeatured
              badgeColor="navy"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
