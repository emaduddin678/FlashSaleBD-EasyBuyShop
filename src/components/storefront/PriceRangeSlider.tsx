"use client";

import { colors } from "../../lib/colors";

interface PriceRangeSliderProps {
  bounds: { min: number; max: number };
  value: { min: number; max: number };
  step?: number;
  onChange: (value: { min: number; max: number }) => void;
  onApply: () => void;
}

const THUMB_CLASSES =
  "absolute top-0 left-0 w-full h-1.5 appearance-none bg-transparent pointer-events-none " +
  "[&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent " +
  "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 " +
  "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand [&::-webkit-slider-thumb]:border-2 " +
  "[&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:cursor-pointer " +
  "[&::-webkit-slider-thumb]:pointer-events-auto " +
  "[&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full " +
  "[&::-moz-range-thumb]:bg-brand [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white " +
  "[&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto";

export default function PriceRangeSlider({
  bounds,
  value,
  step = 100,
  onChange,
  onApply,
}: PriceRangeSliderProps) {
  const range = bounds.max - bounds.min;
  const minPercent = ((value.min - bounds.min) / range) * 100;
  const maxPercent = ((value.max - bounds.min) / range) * 100;

  return (
    <div>
      <div className="flex items-center justify-between text-sm font-medium text-gray-700 mb-3">
        <span>৳{value.min.toLocaleString()}</span>
        <span>৳{value.max.toLocaleString()}</span>
      </div>

      <div className="relative h-1.5 mb-6">
        <div className="absolute inset-0 rounded-full bg-gray-200" />
        <div
          className="absolute h-1.5 rounded-full"
          style={{
            left: `${minPercent}%`,
            right: `${100 - maxPercent}%`,
            backgroundColor: colors.brand,
          }}
        />
        <input
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={step}
          value={value.min}
          onChange={(e) => {
            const next = Math.min(Number(e.target.value), value.max - step);
            onChange({ min: next, max: value.max });
          }}
          className={THUMB_CLASSES}
          aria-label="Minimum price"
        />
        <input
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={step}
          value={value.max}
          onChange={(e) => {
            const next = Math.max(Number(e.target.value), value.min + step);
            onChange({ min: value.min, max: next });
          }}
          className={THUMB_CLASSES}
          aria-label="Maximum price"
        />
      </div>

      <button
        onClick={onApply}
        className="w-full rounded-lg py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#d02f3c]"
        style={{ backgroundColor: colors.brand }}
      >
        Apply Filter
      </button>
    </div>
  );
}
