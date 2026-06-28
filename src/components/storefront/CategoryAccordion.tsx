"use client";

import { ChevronDown } from "lucide-react";
import { categories, type Product } from "../../lib/mockData";
import { megaMenuColumns } from "../../lib/megaMenuData";
import { colors } from "../../lib/colors";

interface CategoryAccordionProps {
  activeSlug?: string;
  activeBucket?: Product["parentCategory"];
  expanded: Set<Product["parentCategory"]>;
  onToggleExpand: (bucket: Product["parentCategory"]) => void;
  onNavigate: (slug: string) => void;
}

export default function CategoryAccordion({
  activeSlug,
  activeBucket,
  expanded,
  onToggleExpand,
  onNavigate,
}: CategoryAccordionProps) {
  return (
    <div className="flex flex-col">
      {categories.map((cat) => {
        const column = megaMenuColumns.find((c) => c.links[0]?.bucket === cat.id);
        const hasChildren = Boolean(column);
        const isExpanded = expanded.has(cat.id);
        const isActiveTop = activeBucket === cat.id && !activeSlug;

        return (
          <div key={cat.id} className="border-b border-gray-100 last:border-0">
            <button
              onClick={() => (hasChildren ? onToggleExpand(cat.id) : onNavigate(cat.id))}
              className="w-full flex items-center justify-between py-2.5 text-left"
            >
              <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                {isActiveTop && (
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: colors.brand }}
                  />
                )}
                {cat.name}
              </span>
              {hasChildren && (
                <ChevronDown
                  className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {hasChildren && isExpanded && (
              <ul className="flex flex-col gap-2 pb-3 pl-1">
                {column!.links.map((link) => {
                  const isActive = activeSlug === link.slug;
                  return (
                    <li key={link.slug}>
                      <button
                        onClick={() => onNavigate(link.slug)}
                        className="flex items-center gap-2 text-[13px] w-full text-left transition-colors duration-150 text-gray-500 hover:text-gray-900"
                        style={isActive ? { color: colors.brand, fontWeight: 600 } : undefined}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: isActive ? colors.brand : "transparent" }}
                        />
                        <span className="pl-2.5">{link.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
