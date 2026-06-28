"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useAppDispatch } from "../../store/hooks";
import { openCheckout } from "../../store/cartSlice";
import { flashSaleProducts } from "../../lib/mockData";
import { colors } from "../../lib/colors";

function useCountdown(targetHours = 8) {
  const [time, setTime] = useState({
    days: 0,
    hours: targetHours,
    mins: 43,
    secs: 22,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => {
        let { days, hours, mins, secs } = prev;
        secs -= 1;
        if (secs < 0) { secs = 59; mins -= 1; }
        if (mins < 0) { mins = 59; hours -= 1; }
        if (hours < 0) { hours = 23; days = Math.max(0, days - 1); }
        return { days, hours, mins, secs };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return time;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function HeroBanner() {
  const dispatch = useAppDispatch();
  const { days, hours, mins, secs } = useCountdown(8);
  const hero = flashSaleProducts[0];

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${colors.brand} 0%, ${colors.flash} 100%)`,
        minHeight: "480px",
      }}
    >
      {/* Diagonal pattern overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)",
          backgroundSize: "20px 20px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 flex flex-col lg:flex-row items-center gap-10">
        {/* Left content */}
        <div className="flex-1 text-white text-center lg:text-left">
          <div className="mb-2">
            <span
              className="font-black tracking-tighter leading-none"
              style={{
                fontSize: "clamp(4rem, 12vw, 8rem)",
                WebkitTextStroke: "3px white",
                color: "transparent",
                display: "block",
              }}
            >
              FLASH
            </span>
            <span
              className="font-black tracking-tight leading-none text-white"
              style={{ fontSize: "clamp(3rem, 10vw, 7rem)", display: "block" }}
            >
              SALE
            </span>
          </div>

          <p className="text-white/90 text-lg font-medium mt-4 mb-6">
            Up to <span className="font-black text-yellow-300">70% OFF</span> on selected items
          </p>

          {/* Countdown */}
          <div className="flex items-center justify-center lg:justify-start gap-2 mb-8">
            {[
              { label: "Days", val: days },
              { label: "Hrs", val: hours },
              { label: "Min", val: mins },
              { label: "Sec", val: secs },
            ].map(({ label, val }, i) => (
              <div key={label} className="flex items-center gap-2">
                <div
                  className="flex flex-col items-center px-3 py-2 rounded-xl min-w-[52px]"
                  style={{ backgroundColor: "#1A1A2E" }}
                >
                  <span className="text-white font-black text-xl leading-none tabular-nums">
                    {pad(val)}
                  </span>
                  <span className="text-white/60 text-[10px] uppercase tracking-wider mt-0.5">
                    {label}
                  </span>
                </div>
                {i < 3 && (
                  <span className="text-white font-black text-xl -mt-2">:</span>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={() => hero && dispatch(openCheckout(hero))}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-base transition-all duration-150 hover:scale-105 active:scale-95 shadow-lg"
            style={{ backgroundColor: "white", color: colors.brand }}
          >
            Shop Now →
          </button>
        </div>

        {/* Right — product image */}
        <div className="flex-1 flex justify-center lg:justify-end">
          <div
            className="relative rounded-2xl shadow-2xl overflow-hidden"
            style={{
              animation: "floatUD 3s ease-in-out infinite",
              width: "min(320px, 80vw)",
              aspectRatio: "1/1",
            }}
          >
            <Image
              src={hero?.image ?? "https://picsum.photos/seed/hero/400/400"}
              alt={hero?.name ?? "Flash sale product"}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 80vw, 320px"
            />
            {hero && (
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
                <p className="text-white font-semibold text-sm truncate">{hero.name}</p>
                <p className="text-yellow-300 font-black text-lg">৳{hero.price.toLocaleString()}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes floatUD {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-16px); }
        }
      `}</style>
    </section>
  );
}
