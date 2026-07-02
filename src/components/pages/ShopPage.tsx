"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import AnnouncementBar from "../storefront/AnnouncementBar";
import Navbar from "../storefront/Navbar";
import Footer from "../storefront/Footer";
import CheckoutModal from "../storefront/CheckoutModal";
import ProductCard from "../storefront/ProductCard";
import PriceRangeSlider from "../storefront/PriceRangeSlider";
import CategoryAccordion from "../storefront/CategoryAccordion";
import { ProductGridSkeleton } from "../ui/Skeleton";
import { categories, products as mockProducts, type Product } from "../../lib/mockData";
import { getCategoryPageMeta, getProducts, resolveCategoryLink } from "../../lib/getProducts";
import { fetchAllActiveProducts } from "../../lib/api/products";
import { colors } from "../../lib/colors";

const PRICE_BOUNDS = { min: 0, max: 10000 };
const PAGE_SIZE = 12;

interface ShopPageProps {
  categorySlug?: string;
}

export default function ShopPage({ categorySlug }: ShopPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const minPrice = Number(searchParams.get("minPrice") ?? PRICE_BOUNDS.min);
  const maxPrice = Number(searchParams.get("maxPrice") ?? PRICE_BOUNDS.max);
  const inStock = searchParams.get("inStock") === "true";
  const sort = searchParams.get("sort") ?? "default";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));

  const activeLink = resolveCategoryLink(categorySlug);
  const { label: categoryLabel, parentBucket: activeBucket, isBucketView } =
    getCategoryPageMeta(categorySlug);
  const bucketMeta = activeBucket ? categories.find((c) => c.id === activeBucket) : undefined;
  const breadcrumbLabel = categoryLabel;
  const heading = !categorySlug
    ? "All Products"
    : isBucketView
      ? categoryLabel ?? "All Products"
      : categoryLabel
        ? `${categoryLabel} - ${bucketMeta?.name ?? ""}`
        : "All Products";

  const [sourceProducts, setSourceProducts] = useState<Product[]>(mockProducts);
  const [productsLoading, setProductsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchAllActiveProducts(100)
      .then((real) => {
        if (!cancelled && real.length > 0) setSourceProducts(real);
      })
      .catch(() => {
        // backend unavailable — keep the mock fallback already in state
      })
      .finally(() => {
        if (!cancelled) setProductsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [priceDraft, setPriceDraft] = useState({ min: minPrice, max: maxPrice });
  const [syncedPrice, setSyncedPrice] = useState({ min: minPrice, max: maxPrice });
  if (syncedPrice.min !== minPrice || syncedPrice.max !== maxPrice) {
    setSyncedPrice({ min: minPrice, max: maxPrice });
    setPriceDraft({ min: minPrice, max: maxPrice });
  }

  const [expandedBuckets, setExpandedBuckets] = useState<Set<Product["parentCategory"]>>(
    () => new Set(activeBucket ? [activeBucket] : [])
  );
  const [syncedBucket, setSyncedBucket] = useState(activeBucket);
  if (syncedBucket !== activeBucket) {
    setSyncedBucket(activeBucket);
    if (activeBucket && !expandedBuckets.has(activeBucket)) {
      setExpandedBuckets(new Set(expandedBuckets).add(activeBucket));
    }
  }

  const buildUrl = (path: string, updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val === undefined) params.delete(key);
      else params.set(key, val);
    });
    const query = params.toString();
    return query ? `${path}?${query}` : path;
  };

  const navigateToCategory = (slug: string) => {
    router.push(buildUrl(`/shop/${slug}`, { page: undefined }));
  };

  const handleApplyPrice = () => {
    router.push(
      buildUrl(pathname, {
        minPrice: priceDraft.min !== PRICE_BOUNDS.min ? String(priceDraft.min) : undefined,
        maxPrice: priceDraft.max !== PRICE_BOUNDS.max ? String(priceDraft.max) : undefined,
        page: undefined,
      })
    );
  };

  const handleInStockChange = (checked: boolean) => {
    router.push(buildUrl(pathname, { inStock: checked ? "true" : undefined, page: undefined }));
  };

  const handleSortChange = (value: string) => {
    router.push(buildUrl(pathname, { sort: value === "default" ? undefined : value }));
  };

  const handlePageChange = (next: number) => {
    router.push(buildUrl(pathname, { page: next > 1 ? String(next) : undefined }));
  };

  const toggleExpand = (bucket: Product["parentCategory"]) => {
    setExpandedBuckets((prev) => {
      const next = new Set(prev);
      if (next.has(bucket)) next.delete(bucket);
      else next.add(bucket);
      return next;
    });
  };

  const filteredProducts = useMemo(
    () => getProducts({ category: categorySlug, minPrice, maxPrice, inStock, sort }, sourceProducts),
    [categorySlug, minPrice, maxPrice, inStock, sort, sourceProducts]
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#F8F9FA" }}>
      <AnnouncementBar />
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
            <Link href="/" className="hover:text-brand transition-colors duration-150">
              Home
            </Link>
            <span>&gt;</span>
            <Link href="/shop" className="hover:text-brand transition-colors duration-150">
              Shop
            </Link>
            {breadcrumbLabel && (
              <>
                <span>&gt;</span>
                <span className="text-gray-600">{breadcrumbLabel}</span>
              </>
            )}
          </nav>

          <h1 className="text-2xl font-bold mb-2" style={{ color: "#1A1A2E" }}>
            {heading}
          </h1>

          <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
            <p className="text-sm text-gray-500 flex items-center gap-2">
              Discover our curated selection of premium products.
              <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600">
                {filteredProducts.length} items
              </span>
            </p>
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-600 focus:outline-none focus:border-brand"
            >
              <option value="default">Default Sorting</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <aside className="w-full lg:w-60 shrink-0">
              <div className="lg:sticky lg:top-20">
                <div
                  className="bg-white rounded-xl border border-gray-100 p-5"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
                >
                  <div className="flex items-center gap-2 mb-5">
                    <SlidersHorizontal className="w-4 h-4" style={{ color: colors.ink }} />
                    <h2 className="text-sm font-bold" style={{ color: colors.ink }}>
                      Refine Selection
                    </h2>
                  </div>

                  <div className="mb-6 pb-6 border-b border-gray-100">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-3">
                      Price Range
                    </h3>
                    <PriceRangeSlider
                      bounds={PRICE_BOUNDS}
                      value={priceDraft}
                      onChange={setPriceDraft}
                      onApply={handleApplyPrice}
                    />
                  </div>

                  <div className="mb-6 pb-6 border-b border-gray-100">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-3">
                      Categories
                    </h3>
                    <CategoryAccordion
                      activeSlug={activeLink?.slug}
                      activeBucket={activeBucket}
                      expanded={expandedBuckets}
                      onToggleExpand={toggleExpand}
                      onNavigate={navigateToCategory}
                    />
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-3">
                      Availability
                    </h3>
                    <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={inStock}
                        onChange={(e) => handleInStockChange(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 accent-brand"
                      />
                      In Stock Only
                    </label>
                  </div>
                </div>
              </div>
            </aside>

            {/* Product grid */}
            <div className="flex-1">
              {productsLoading ? (
                <ProductGridSkeleton count={12} />
              ) : pageProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {pageProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <p className="text-gray-500 text-sm">No products match your filters.</p>
                </div>
              )}

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:border-brand hover:text-brand transition-colors duration-150"
                  >
                    Prev
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      onClick={() => handlePageChange(n)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors duration-150 ${
                        n === currentPage
                          ? "text-white"
                          : "text-gray-600 border border-gray-200 hover:border-brand hover:text-brand"
                      }`}
                      style={n === currentPage ? { backgroundColor: colors.brand } : undefined}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:border-brand hover:text-brand transition-colors duration-150"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <CheckoutModal />
    </div>
  );
}
