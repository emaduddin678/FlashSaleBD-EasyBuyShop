import { categories, products, type Product } from "./mockData";
import { getMegaMenuLinkBySlug } from "./megaMenuData";

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: string;
}

const PARENT_CATEGORY_IDS = categories.map((c) => c.id) as string[];

export function isParentCategory(value?: string): value is Product["parentCategory"] {
  return !!value && PARENT_CATEGORY_IDS.includes(value);
}

export function getProducts(filters: ProductFilters = {}, source: Product[] = products): Product[] {
  const { category, minPrice, maxPrice, inStock, sort } = filters;

  const list = source.filter((p) => {
    if (category && p.category !== category && p.parentCategory !== category) return false;
    if (minPrice !== undefined && p.price < minPrice) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false;
    if (inStock && p.stock !== undefined && p.stock <= 0) return false;
    return true;
  });

  const sorted = [...list];
  if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
  else if (sort === "newest") sorted.reverse();

  return sorted;
}

function humanizeSlug(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export interface CategoryPageMeta {
  label?: string;
  parentBucket?: Product["parentCategory"];
  isBucketView: boolean;
}

export function getCategoryPageMeta(categorySlug?: string): CategoryPageMeta {
  if (!categorySlug) return { isBucketView: false };

  if (isParentCategory(categorySlug)) {
    return {
      label: categories.find((c) => c.id === categorySlug)?.name,
      parentBucket: categorySlug,
      isBucketView: true,
    };
  }

  const curated = getMegaMenuLinkBySlug(categorySlug);
  if (curated) {
    return { label: curated.label, parentBucket: curated.bucket, isBucketView: false };
  }

  const match = products.find((p) => p.category === categorySlug);
  if (match) {
    return { label: humanizeSlug(categorySlug), parentBucket: match.parentCategory, isBucketView: false };
  }

  return { isBucketView: false };
}

export function resolveCategoryLink(categorySlug?: string) {
  return categorySlug ? getMegaMenuLinkBySlug(categorySlug) : undefined;
}
