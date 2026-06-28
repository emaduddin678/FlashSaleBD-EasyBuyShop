const trustItems = [
  {
    icon: "🚚",
    title: "Fast Delivery",
    subtitle: "Within 24-48 hours across Bangladesh",
  },
  {
    icon: "🔒",
    title: "Secure Payment",
    subtitle: "100% safe payment methods",
  },
  {
    icon: "📞",
    title: "24/7 Support",
    subtitle: "Always here to help you",
  },
  {
    icon: "↩️",
    title: "Easy Returns",
    subtitle: "7-day hassle-free returns",
  },
];

export default function TrustSection() {
  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {trustItems.map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center text-center gap-3 p-4"
            >
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-2xl"
                style={{ backgroundColor: "#FFF1F2" }}
              >
                {item.icon}
              </div>
              <div>
                <p className="font-bold text-sm" style={{ color: "#1A1A2E" }}>
                  {item.title}
                </p>
                <p className="text-xs text-gray-400 mt-0.5 leading-snug">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
