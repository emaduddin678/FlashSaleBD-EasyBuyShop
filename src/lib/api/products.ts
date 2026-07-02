import { apiFetch } from "./client"
import type { Product } from "../mockData"

// ── Backend response shapes ────────────────────────────────────────────────────
// Deliberately NOT scoped by storeSlug — Flash Sale is a cross-store deals
// showcase (Phase 6.1 decision), not its own product domain, so it pulls
// active discounted products from the whole shared catalog.

interface BackendCategory {
  _id: string
  name: string
  slug: string
}

export interface BackendProduct {
  _id: string
  title: string
  shortDescription: string
  regularPrice: number
  sellingPrice: number
  primaryImage: string
  status: "active" | "draft" | "archived"
  isFeatured: boolean
  totalStock: number
  ratingAverage?: number
  reviewCount?: number
  mainCategory: BackendCategory | null
  createdAt: string
}

/** The backend's `discountPercent` field is present in the schema but comes
 *  back null on every live product even when regularPrice > sellingPrice —
 *  confirmed empirically against the running backend, not just assumed from
 *  the type. Computed here instead of trusted. (Footwear's and FashionHub's
 *  own `buildBadge()` functions turned out to have this exact same latent
 *  bug — fixed alongside this one, see Phase 6.2 notes.) */
function computeDiscountPercent(p: BackendProduct): number {
  if (p.regularPrice <= p.sellingPrice || p.regularPrice <= 0) return 0
  return Math.round(((p.regularPrice - p.sellingPrice) / p.regularPrice) * 100)
}

interface ApiListResponse {
  success: boolean
  message: string
  payload: {
    items: BackendProduct[]
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

const PLACEHOLDER_IMAGE = "https://picsum.photos/seed/flash-sale-item/400/400"

/** Maps a real backend product onto the local mock `Product` shape so every
 *  existing component (ProductCard, CheckoutModal, ShopPage's filter/sort
 *  pipeline) keeps working unchanged regardless of data source. There's no
 *  real backend equivalent to the mock home-appliances/decor/cookware
 *  taxonomy, so real products are bucketed into the "others" category —
 *  honest (they really don't belong to any of the other 3 buckets) rather
 *  than force-fit into a fictional one. */
export function normalizeProduct(p: BackendProduct, rank?: number): Product {
  return {
    id: p._id,
    name: p.title,
    description: p.shortDescription,
    price: p.sellingPrice,
    originalPrice: p.regularPrice,
    discountPercent: computeDiscountPercent(p),
    image: p.primaryImage || PLACEHOLDER_IMAGE,
    category: p.mainCategory?.slug ?? "general",
    parentCategory: "others",
    stock: p.totalStock,
    rating: p.ratingAverage,
    reviews: p.reviewCount,
    rank,
    isFlashSale: computeDiscountPercent(p) > 0,
    isFeatured: p.isFeatured,
    isTopChart: rank !== undefined,
  }
}

async function fetchActiveProducts(limit: number): Promise<BackendProduct[]> {
  const data = await apiFetch<ApiListResponse>("/api/products", {
    query: { status: "active", limit, sortBy: "createdAt", sortOrder: "desc" },
  })
  return data.payload.items
}

/** All active products across every store, for the Shop page's own
 *  price/sort/in-stock filtering pipeline. */
export async function fetchAllActiveProducts(limit = 100): Promise<Product[]> {
  const items = await fetchActiveProducts(limit)
  return items.map((p) => normalizeProduct(p))
}

/** Highest-discount active products, for the homepage Flash Sale grid. */
export async function fetchFlashSaleProducts(limit = 10): Promise<Product[]> {
  const items = await fetchActiveProducts(100)
  const discounted = items
    .filter((p) => computeDiscountPercent(p) > 0)
    .sort((a, b) => computeDiscountPercent(b) - computeDiscountPercent(a))
  return discounted.slice(0, limit).map((p) => normalizeProduct(p))
}

/** Active products flagged `isFeatured` by admin, for the Featured grid. */
export async function fetchFeaturedProducts(limit = 8): Promise<Product[]> {
  const items = await fetchActiveProducts(100)
  const featured = items.filter((p) => p.isFeatured)
  const source = featured.length > 0 ? featured : items
  return source.slice(0, limit).map((p) => normalizeProduct(p))
}

/** Best-rated / most-reviewed active products, ranked, for the Top Charts grid. */
export async function fetchTopChartProducts(limit = 8): Promise<Product[]> {
  const items = await fetchActiveProducts(100)
  const ranked = [...items].sort((a, b) => {
    const scoreA = (a.ratingAverage ?? 0) * 1000 + (a.reviewCount ?? 0)
    const scoreB = (b.ratingAverage ?? 0) * 1000 + (b.reviewCount ?? 0)
    return scoreB - scoreA
  })
  return ranked.slice(0, limit).map((p, i) => normalizeProduct(p, i + 1))
}
