import Link from "next/link";
import {
  RiFacebookFill,
  RiInstagramFill,
  RiYoutubeFill,
} from "@remixicon/react";
import { colors } from "../../lib/colors";

const quickLinks = ["Home", "Shop", "Flash Sale", "Track Order", "About Us", "Contact"];
const topCategories = ["Home Appliances", "Home Decor", "Cookware", "Others", "New Arrivals", "Best Sellers"];
const policies = ["Privacy Policy", "Return Policy", "Shipping Policy", "Terms of Service", "FAQ"];

export default function Footer() {
  return (
    <footer style={{ backgroundColor: "#1A1A2E" }} className="text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Logo + info */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-lg"
                style={{ backgroundColor: colors.brand }}
              >
                F
              </div>
              <span className="text-lg font-black text-white">
                Flash<span style={{ color: colors.brand }}>Sales</span>
              </span>
            </div>
            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
              Best Deals in Bangladesh — Your one-stop destination for flash deals on home & lifestyle products.
            </p>
            <div className="space-y-1.5 text-xs text-gray-400">
              <p>📍 House 42, Road 11, Banani, Dhaka 1213</p>
              <p>📧 support@flash-sales.com.bd</p>
              <p>📞 01700-000000</p>
            </div>
            {/* Socials */}
            <div className="flex gap-3 mt-5">
              {[
                { icon: RiFacebookFill, label: "Facebook" },
                { icon: RiInstagramFill, label: "Instagram" },
                { icon: RiYoutubeFill, label: "YouTube" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors duration-150"
                >
                  <Icon className="w-4 h-4 text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-bold text-sm mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map((l) => (
                <li key={l}>
                  <Link
                    href="#"
                    className="text-xs text-gray-400 hover:text-white transition-colors duration-150"
                  >
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-bold text-sm mb-4">Top Categories</h3>
            <ul className="space-y-2">
              {topCategories.map((c) => (
                <li key={c}>
                  <Link
                    href="#"
                    className="text-xs text-gray-400 hover:text-white transition-colors duration-150"
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-white font-bold text-sm mb-4">Policies</h3>
            <ul className="space-y-2">
              {policies.map((p) => (
                <li key={p}>
                  <Link
                    href="#"
                    className="text-xs text-gray-400 hover:text-white transition-colors duration-150"
                  >
                    {p}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-green-400" />
            <span className="text-xs text-gray-400">All services are online</span>
          </div>

          <p className="text-xs text-gray-500 text-center">
            © {new Date().getFullYear()} FlashSales Bangladesh. All rights reserved.
          </p>

          {/* Payment badges */}
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {["bKash", "Nagad", "Visa", "MasterCard", "COD"].map((method) => (
              <span
                key={method}
                className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-semibold text-white"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
