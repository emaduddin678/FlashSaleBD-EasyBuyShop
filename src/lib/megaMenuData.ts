import { Home, Zap, Grid3x3, type LucideIcon } from "lucide-react";
import type { Product } from "./mockData";

export interface MegaMenuLink {
  label: string;
  slug: string;
  bucket: Product["parentCategory"];
}

export interface MegaMenuColumn {
  title: string;
  icon: LucideIcon;
  links: MegaMenuLink[];
}

export const megaMenuColumns: MegaMenuColumn[] = [
  {
    title: "Home Decor",
    icon: Home,
    links: [
      { label: "Dining Set", slug: "dining-set", bucket: "home-decor" },
      { label: "Table Runner", slug: "table-runner", bucket: "home-decor" },
      { label: "Bed Sheet", slug: "bed-sheet", bucket: "home-decor" },
      { label: "Floor Mat", slug: "floor-mat", bucket: "home-decor" },
      { label: "Carpet", slug: "carpet", bucket: "home-decor" },
    ],
  },
  {
    title: "Home Appliances",
    icon: Zap,
    links: [
      { label: "Oven", slug: "oven", bucket: "home-appliances" },
      { label: "Mixer-Grinder", slug: "mixer-grinder", bucket: "home-appliances" },
      { label: "Air Fryer", slug: "air-fryer", bucket: "home-appliances" },
      { label: "Multi Cooker", slug: "multi-cooker", bucket: "home-appliances" },
      { label: "Pressure Cooker", slug: "pressure-cooker", bucket: "home-appliances" },
    ],
  },
  {
    title: "Others",
    icon: Grid3x3,
    links: [
      { label: "Coffee Mug", slug: "coffee-mug", bucket: "others" },
      { label: "Water Bottle", slug: "water-bottle", bucket: "others" },
      { label: "Lunch Box", slug: "lunch-box", bucket: "others" },
      { label: "BBQ Machine", slug: "bbq-machine", bucket: "others" },
      { label: "Cutlery Items", slug: "cutlery-items", bucket: "others" },
    ],
  },
];

export function getMegaMenuLinkBySlug(slug: string): MegaMenuLink | undefined {
  for (const column of megaMenuColumns) {
    const found = column.links.find((link) => link.slug === slug);
    if (found) return found;
  }
  return undefined;
}
