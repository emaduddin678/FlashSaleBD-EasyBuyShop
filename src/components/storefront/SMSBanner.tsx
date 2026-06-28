"use client";

import { useState } from "react";
import { colors } from "../../lib/colors";

export default function SMSBanner() {
  const [phone, setPhone] = useState("");
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState("");

  function handleJoin() {
    const bd = /^01[3-9]\d{8}$/;
    if (!bd.test(phone)) {
      setError("Please enter a valid BD phone number (e.g. 01XXXXXXXXX)");
      return;
    }
    setError("");
    setJoined(true);
  }

  return (
    <section
      className="py-14 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: "#1A1A2E" }}
    >
      <div className="max-w-xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-white mb-2">
          Get Exclusive Flash Deals
        </h2>
        <p className="text-gray-400 text-sm mb-6">
          Join our SMS list for early access to flash sales
        </p>

        {joined ? (
          <div className="bg-green-500/20 border border-green-500/30 rounded-xl p-4">
            <p className="text-green-400 font-semibold text-sm">
              🎉 You&apos;re in! Watch your phone for exclusive deals.
            </p>
          </div>
        ) : (
          <>
            <div className="flex gap-2 max-w-md mx-auto">
              <input
                type="tel"
                value={phone}
                onChange={(e) => { setPhone(e.target.value); setError(""); }}
                placeholder="017XXXXXXXX"
                className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-red-400 focus:bg-white/15 transition-colors"
              />
              <button
                onClick={handleJoin}
                className="px-5 py-3 rounded-xl font-bold text-sm text-white transition-all duration-150 hover:opacity-90 active:scale-95 shrink-0"
                style={{ backgroundColor: colors.brand }}
              >
                Join Now
              </button>
            </div>
            {error && (
              <p className="text-red-400 text-xs mt-2">{error}</p>
            )}
            <p className="text-gray-600 text-xs mt-3">
              We respect your privacy. No spam, ever. Unsubscribe anytime.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
