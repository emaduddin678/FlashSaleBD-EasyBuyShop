"use client"

import Image from "next/image"
import { useAppDispatch } from "../../store/hooks"
import { openCheckout } from "../../store/cartSlice"
import type { Product } from "../../lib/mockData"
import { colors } from "../../lib/colors"
import { ShoppingCart, Send, Heart, Flame } from "lucide-react"
import { useState } from "react"

interface ProductCardProps {
  product: Product
  showRank?: boolean
  showFeatured?: boolean
  badgeColor?: "red" | "navy" | "gold"
}

export default function ProductCard({
  product,
  showRank = false,
  showFeatured = false,
  badgeColor = "red",
}: ProductCardProps) {
  const dispatch = useAppDispatch()
  const [wished, setWished] = useState(false)

  const badgeBg =
    badgeColor === "navy"
      ? colors.navy
      : badgeColor === "gold"
        ? "#FFD700"
        : colors.brand
  const badgeText = badgeColor === "gold" ? "#1A1A2E" : "white"
  const badgeLabel = showFeatured
    ? "Featured"
    : badgeColor === "red"
      ? "Hot"
      : "Sale"

  const savedAmount = product.originalPrice - product.price
  const isLowStock = product.stock !== undefined && product.stock <= 5

  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-sm border border-gray-100 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(0,0,0,0.11)]"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
        />

        {/* Top-left: rank circle or label badge */}
        {showRank && product.rank ? (
          <div className="absolute top-2.5 left-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#FFD700] text-[11px] font-bold text-[#1A1A2E]">
            #{product.rank}
          </div>
        ) : (
          <div
            className="absolute top-2.5 left-2.5 z-10 rounded-md px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase"
            style={{ backgroundColor: badgeBg, color: badgeText }}
          >
            {badgeLabel}
          </div>
        )}

        {/* Top-right: discount pill */}
        <div className="absolute top-2.5 right-2.5 z-10 rounded-full bg-flash px-2 py-0.5 text-[10px] font-bold text-white">
          -{product.discountPercent}%
        </div>

        {/* Bottom-right: wishlist */}
        <button
          onClick={() => setWished((w) => !w)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-2.5 bottom-2.5 z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-gray-200 bg-white/90 transition-all duration-150 hover:border-brand hover:bg-white"
        >
          <Heart
            size={14}
            className={
              wished ? "fill-brand text-brand" : "text-gray-400"
            }
          />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        {/* Name + description */}
        <p className="truncate text-[13px] leading-snug font-semibold text-gray-900">
          {product.name}
        </p>
        {showFeatured && (
          <p className="truncate text-[11px] text-gray-400">
            {product.description}
          </p>
        )}

        {/* Rating */}
        <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
          <span className="tracking-tighter text-amber-400">★★★★★</span>
          <span>
            {product.rating ?? "4.8"} ({product.reviews ?? "0"})
          </span>
        </div>

        {/* Price */}
        <div className="flex flex-wrap items-baseline gap-1.5">
          <span className="text-[16px] font-bold text-brand">
            ৳{product.price.toLocaleString()}
          </span>
          <span className="text-[11px] text-gray-400 line-through">
            ৳{product.originalPrice.toLocaleString()}
          </span>
          {savedAmount > 0 && (
            <span className="rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">
              Save ৳{savedAmount.toLocaleString()}
            </span>
          )}
        </div>

        {/* Low stock warning */}
        {isLowStock && (
          <p className="flex items-center gap-1 text-[10px] font-semibold text-amber-600">
            <Flame size={11} />
            Only {product.stock} left
          </p>
        )}

        <div className="my-1 h-px bg-gray-100" />

        {/* Action buttons */}
        <div className="mt-auto flex flex-col gap-1.5">
          <button
            onClick={() => dispatch(openCheckout(product))}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-navy bg-white py-2 text-[12px] font-semibold text-navy transition-all duration-150 hover:bg-[#f0f3fa] active:scale-[0.97]"
          >
            <ShoppingCart size={14} />
            Add to cart
          </button>
          <button
            onClick={() => dispatch(openCheckout(product))}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand py-2 text-[12px] font-semibold text-white transition-all duration-150 hover:bg-[#d02f3c] active:scale-[0.97]"
          >
            Order now
            <Send size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}
