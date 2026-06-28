"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  RiSearchLine,
  RiShoppingCartLine,
  RiMenuLine,
  RiCloseLine,
} from "@remixicon/react";
import { ChevronDown, ArrowRight } from "lucide-react";
import { useAppSelector } from "../../store/hooks";
import { megaMenuColumns } from "../../lib/megaMenuData";
import { colors } from "../../lib/colors";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Flash Sale", href: "/flash-sale", isFlash: true },
  { label: "Track Order", href: "/track-order" },
];

const MENU_CLOSE_DELAY = 150;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartCount = useAppSelector((s) =>
    s.cart.items.reduce((acc, i) => acc + i.quantity, 0)
  );

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const openShopMenu = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setShopMenuOpen(true);
  };

  const closeShopMenuWithDelay = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setShopMenuOpen(false);
    }, MENU_CLOSE_DELAY);
  };

  return (
    <nav
      className="sticky top-0 z-40 w-full bg-white border-b border-gray-100"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-lg"
              style={{ backgroundColor: colors.brand }}
            >
              F
            </div>
            <span
              className="text-lg font-black tracking-tight"
              style={{ color: "#1A1A2E" }}
            >
              Flash
              <span style={{ color: colors.brand }}>Sales</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) =>
              link.label === "Shop" ? (
                <div
                  key={link.label}
                  className="flex items-center"
                  onMouseEnter={openShopMenu}
                  onMouseLeave={closeShopMenuWithDelay}
                >
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-150 flex items-center gap-1"
                  >
                    Shop
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        shopMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </Link>
                </div>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-sm font-medium transition-colors duration-150 flex items-center gap-1 ${
                    link.isFlash
                      ? "text-red-600 hover:text-red-700 font-semibold"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {link.isFlash && (
                    <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  )}
                  {link.label}
                </Link>
              )
            )}
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-3">
            <button
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-150"
              aria-label="Search"
            >
              <RiSearchLine className="w-5 h-5 text-gray-600" />
            </button>

            <Link
              href="/cart"
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors duration-150"
              aria-label="Cart"
            >
              <RiShoppingCartLine className="w-5 h-5 text-gray-600" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full text-white text-[10px] font-bold flex items-center justify-center px-1"
                  style={{ backgroundColor: colors.brand }}
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Hamburger */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-150"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <RiCloseLine className="w-5 h-5 text-gray-600" />
              ) : (
                <RiMenuLine className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mega menu panel */}
      {shopMenuOpen && (
        <div
          onMouseEnter={openShopMenu}
          onMouseLeave={closeShopMenuWithDelay}
          className="hidden md:block absolute left-0 top-full w-screen z-50 bg-white"
          style={{
            borderTop: `1px solid ${colors.line}`,
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-4 gap-8">
              {megaMenuColumns.map((column) => {
                const Icon = column.icon;
                return (
                  <div key={column.title}>
                    <div className="flex items-center gap-2 mb-4">
                      <Icon className="w-4 h-4" style={{ color: colors.ink }} />
                      <h3
                        className="text-sm font-bold"
                        style={{ color: colors.ink }}
                      >
                        {column.title}
                      </h3>
                    </div>
                    <ul className="flex flex-col gap-3">
                      {column.links.map((link) => (
                        <li key={link.slug}>
                          <Link
                            href={`/shop/${link.slug}`}
                            onClick={() => setShopMenuOpen(false)}
                            className="text-[13px] text-gray-600 hover:text-brand transition-colors duration-150"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}

              {/* Promo card */}
              <div
                className="rounded-xl p-5 flex flex-col"
                style={{ backgroundColor: "#fff5f5" }}
              >
                <span
                  className="inline-block self-start rounded-full px-2 py-0.5 text-[10px] font-bold text-white mb-3"
                  style={{ backgroundColor: colors.brand }}
                >
                  NEW
                </span>
                <h4
                  className="text-base font-bold mb-1"
                  style={{ color: "#1A1A2E" }}
                >
                  Flash Sale
                </h4>
                <p className="text-[13px] text-gray-600 mb-4">
                  Up to 70% off on selected items
                </p>
                <Link
                  href="/flash-sale"
                  onClick={() => setShopMenuOpen(false)}
                  className="mt-auto text-sm font-semibold inline-flex items-center gap-1 transition-colors duration-150"
                  style={{ color: colors.brand }}
                >
                  Shop Now
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="text-center mt-6 pt-6 border-t border-gray-100">
              <Link
                href="/shop"
                onClick={() => setShopMenuOpen(false)}
                className="text-sm font-semibold inline-flex items-center gap-1 transition-colors duration-150"
                style={{ color: colors.brand }}
              >
                View All Products
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4 pt-2">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-2 py-3 text-sm font-medium border-b border-gray-50 last:border-0 ${
                link.isFlash ? "text-red-600 font-semibold" : "text-gray-700"
              }`}
            >
              {link.isFlash && (
                <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
