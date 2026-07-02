import Link from "next/link";
import { categories } from "../../lib/mockData";

export default function CategorySection() {
  return (
    <section
      className="py-10 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: "#F8F9FA" }}
    >
      <div className="max-w-7xl mx-auto w-full">
        <h2 className="text-2xl font-bold mb-6" style={{ color: "#1A1A2E" }}>
          Shop by Category
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop/${cat.id}`}
              className={`group relative bg-gradient-to-br ${cat.gradient} rounded-2xl p-6 flex flex-col items-center justify-center gap-3 transition-all duration-150 hover:scale-105 cursor-pointer border-0 text-white`}
              style={{
                minHeight: "160px",
                boxShadow: "0 4px 16px rgba(0,0,0,0.10)",
              }}
            >
              <span className="text-5xl leading-none">{cat.icon}</span>
              <div className="text-center">
                <p className="font-bold text-sm">{cat.name}</p>
                <p className="text-white/70 text-xs mt-0.5">{cat.count} items</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
