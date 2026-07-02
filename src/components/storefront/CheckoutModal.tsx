"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { RiCloseLine, RiSubtractLine, RiAddLine, RiLoader4Line } from "@remixicon/react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { closeCheckout, addToCart } from "../../store/cartSlice";
import { colors } from "../../lib/colors";
import { createOrder, type CreateOrderPayload } from "../../lib/api/orders";
import type { StoredOrder } from "../../lib/trackingData";

type DeliveryZone = "inside" | "outside";

const DELIVERY_FEES: Record<DeliveryZone, number> = {
  inside: 60,
  outside: 100,
};

type PaymentMethod = "cod" | "bkash" | "nagad" | "rocket" | "card";

const PAYMENT_METHODS: { id: PaymentMethod; label: string; apiMethod: CreateOrderPayload["payment"]["method"] }[] = [
  { id: "cod", label: "Cash on Delivery", apiMethod: "cash_on_delivery" },
  { id: "bkash", label: "bKash", apiMethod: "bkash" },
  { id: "nagad", label: "Nagad", apiMethod: "nagad" },
  { id: "rocket", label: "Rocket", apiMethod: "rocket" },
  { id: "card", label: "Card", apiMethod: "card" },
];

export default function CheckoutModal() {
  const dispatch = useAppDispatch();
  const { isCheckoutOpen, selectedProduct } = useAppSelector((s) => s.cart);

  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState<DeliveryZone>("inside");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isCheckoutOpen) {
      setQty(1);
      setName("");
      setPhone("");
      setAddress("");
      setZone("inside");
      setPaymentMethod("cod");
      setCoupon("");
      setCouponApplied(false);
      setLoading(false);
      setSuccess(false);
      setErrors({});
      setSubmitError("");
    }
  }, [isCheckoutOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch(closeCheckout());
    };
    if (isCheckoutOpen) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isCheckoutOpen, dispatch]);

  if (!isCheckoutOpen || !selectedProduct) return null;

  const subtotal = selectedProduct.price * qty;
  const deliveryFee = DELIVERY_FEES[zone];
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal + deliveryFee - discount;

  function validate() {
    const errs: Record<string, string> = {};
    if (name.trim().length < 3) errs.name = "Name must be at least 3 characters";
    if (!/^01[3-9]\d{8}$/.test(phone)) errs.phone = "Enter a valid BD number (01XXXXXXXXX)";
    if (address.trim().length < 10) errs.address = "Please enter a full delivery address (min 10 chars)";
    return errs;
  }

  async function handleSubmit() {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitError("");
    setLoading(true);

    const product = selectedProduct!;
    const city = zone === "inside" ? "Dhaka" : "Outside Dhaka";
    const paymentApiMethod = PAYMENT_METHODS.find((m) => m.id === paymentMethod)!.apiMethod;

    const payload: CreateOrderPayload = {
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        shippingAddress: {
          street: address.trim(),
          city,
          state: city,
          country: "Bangladesh",
        },
      },
      items: [
        {
          productId: /^[0-9a-fA-F]{24}$/.test(product.id) ? product.id : undefined,
          productName: product.name,
          quantity: qty,
          unitPrice: product.price,
          totalPrice: subtotal,
        },
      ],
      pricing: {
        subtotal,
        discountAmount: discount || undefined,
        couponCode: couponApplied ? coupon.trim().toUpperCase() : undefined,
        shippingCost: deliveryFee,
        total,
      },
      payment: { method: paymentApiMethod },
      source: "website",
    };

    try {
      const result = await createOrder(payload);
      const realOrderId = result.payload.orderId;

      const [firstName, ...rest] = name.trim().split(" ");
      const stored: StoredOrder = {
        orderId: realOrderId,
        placedAt: new Date().toISOString(),
        customer: { firstName: firstName ?? name.trim(), lastName: rest.join(" "), phone: phone.trim() },
        delivery: { address: address.trim(), city, type: "home", speed: "standard" },
        payment: { method: paymentMethod },
        pricing: { subtotal, deliveryCharge: deliveryFee, discount, total },
        items: [{ id: 1, name: product.name, price: product.price, quantity: qty }],
      };
      sessionStorage.setItem("lastOrder", JSON.stringify(stored));

      dispatch(addToCart({ product, quantity: qty }));
      setOrderId(realOrderId);
      setSuccess(true);
    } catch {
      setSubmitError("Couldn't place your order — please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleApplyCoupon() {
    if (coupon.trim().toUpperCase() === "FLASH10") {
      setCouponApplied(true);
    } else {
      setCouponApplied(false);
    }
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === overlayRef.current) dispatch(closeCheckout()); }}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl"
        style={{
          animation: "modalIn 0.18s ease-out",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10"
        >
          <h2 className="font-bold text-base" style={{ color: "#1A1A2E" }}>
            Secure Checkout 🔒
          </h2>
          <button
            onClick={() => dispatch(closeCheckout())}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <RiCloseLine className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {success ? (
          /* ── Success state ── */
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center gap-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-4xl"
              style={{ backgroundColor: "#dcfce7", animation: "popIn 0.4s ease-out" }}
            >
              ✅
            </div>
            <h3 className="text-xl font-black" style={{ color: "#1A1A2E" }}>
              Order Placed Successfully! 🎉
            </h3>
            <p className="text-gray-500 text-sm">
              Order ID:{" "}
              <span className="font-bold text-gray-800">{orderId}</span>
            </p>
            <p className="text-gray-400 text-sm">
              Our team will call you within 1 hour to confirm delivery.
            </p>
            <button
              onClick={() => dispatch(closeCheckout())}
              className="mt-2 px-8 py-3 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90"
              style={{ backgroundColor: colors.brand }}
            >
              Close
            </button>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Order summary */}
            <div className="rounded-xl border border-gray-100 p-4 space-y-3">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Order Summary</p>

              <div className="flex gap-3 items-start">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-gray-50">
                  <Image
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800 leading-snug line-clamp-2">
                    {selectedProduct.name}
                  </p>
                  <p className="text-sm font-black mt-1" style={{ color: colors.brand }}>
                    ৳{selectedProduct.price.toLocaleString()}
                  </p>
                </div>
                {/* Qty */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                  >
                    <RiSubtractLine className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-bold w-5 text-center">{qty}</span>
                  <button
                    onClick={() => setQty((q) => q + 1)}
                    className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                  >
                    <RiAddLine className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Coupon */}
              <div className="flex gap-2">
                <input
                  value={coupon}
                  onChange={(e) => { setCoupon(e.target.value); setCouponApplied(false); }}
                  placeholder="Coupon code (try FLASH10)"
                  className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-red-300"
                />
                <button
                  onClick={handleApplyCoupon}
                  className="px-3 py-2 rounded-lg text-xs font-bold border transition-colors"
                  style={{
                    borderColor: colors.brand,
                    color: couponApplied ? "white" : colors.brand,
                    backgroundColor: couponApplied ? colors.brand : "transparent",
                  }}
                >
                  {couponApplied ? "Applied ✓" : "Apply"}
                </button>
              </div>

              {/* Price breakdown */}
              <div className="space-y-1 pt-2 border-t border-gray-50 text-xs">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal ({qty} item{qty > 1 ? "s" : ""})</span>
                  <span>৳{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Delivery Fee</span>
                  <span>৳{deliveryFee}</span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-green-600">
                    <span>Coupon Discount</span>
                    <span>-৳{discount}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-sm pt-1 border-t border-gray-100">
                  <span style={{ color: "#1A1A2E" }}>Total</span>
                  <span style={{ color: colors.brand }}>৳{total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Customer details */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Customer Details</p>

              <div>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name (Ex: Rahim Uddin)"
                  className={`w-full px-3 py-2.5 text-sm border rounded-xl focus:outline-none transition-colors ${
                    errors.name ? "border-red-400 focus:border-red-400" : "border-gray-200 focus:border-red-300"
                  }`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number (017XXXXXXXX)"
                  type="tel"
                  className={`w-full px-3 py-2.5 text-sm border rounded-xl focus:outline-none transition-colors ${
                    errors.phone ? "border-red-400 focus:border-red-400" : "border-gray-200 focus:border-red-300"
                  }`}
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>

              <div>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Delivery Address (House, Road, Area, District)"
                  rows={3}
                  className={`w-full px-3 py-2.5 text-sm border rounded-xl focus:outline-none transition-colors resize-none ${
                    errors.address ? "border-red-400 focus:border-red-400" : "border-gray-200 focus:border-red-300"
                  }`}
                />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>

              {/* Delivery zone */}
              <div>
                <p className="text-xs text-gray-500 mb-2">Delivery Area</p>
                <div className="grid grid-cols-2 gap-2">
                  {(["inside", "outside"] as DeliveryZone[]).map((z) => (
                    <button
                      key={z}
                      onClick={() => setZone(z)}
                      className="py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all duration-150 text-left"
                      style={{
                        borderColor: zone === z ? colors.brand : "#e5e7eb",
                        color: zone === z ? colors.brand : "#6b7280",
                        backgroundColor: zone === z ? "#FFF1F2" : "white",
                      }}
                    >
                      {z === "inside" ? "🏙️ Inside Dhaka" : "🗺️ Outside Dhaka"}
                      <span className="block font-black text-sm mt-0.5">
                        ৳{DELIVERY_FEES[z]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment method */}
              <div>
                <p className="text-xs text-gray-500 mb-2">Payment Method</p>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className="py-2 px-2 rounded-xl border text-xs font-semibold transition-all duration-150"
                      style={{
                        borderColor: paymentMethod === m.id ? colors.brand : "#e5e7eb",
                        color: paymentMethod === m.id ? colors.brand : "#6b7280",
                        backgroundColor: paymentMethod === m.id ? "#FFF1F2" : "white",
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {submitError && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">
                {submitError}
              </p>
            )}

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
              style={{
                background: `linear-gradient(135deg, ${colors.brand}, ${colors.flash})`,
              }}
            >
              {loading ? (
                <>
                  <RiLoader4Line className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                `Place Order — ৳${total.toLocaleString()}`
              )}
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes popIn {
          0% { transform: scale(0); }
          70% { transform: scale(1.15); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
