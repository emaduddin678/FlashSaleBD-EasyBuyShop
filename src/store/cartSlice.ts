import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../lib/mockData";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isCheckoutOpen: boolean;
  selectedProduct: Product | null;
}

const initialState: CartState = {
  items: [],
  isCheckoutOpen: false,
  selectedProduct: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    openCheckout(state, action: PayloadAction<Product>) {
      state.selectedProduct = action.payload;
      state.isCheckoutOpen = true;
    },
    closeCheckout(state) {
      state.isCheckoutOpen = false;
      state.selectedProduct = null;
    },
    addToCart(state, action: PayloadAction<{ product: Product; quantity: number }>) {
      const existing = state.items.find((i) => i.product.id === action.payload.product.id);
      if (existing) {
        existing.quantity += action.payload.quantity;
      } else {
        state.items.push({ product: action.payload.product, quantity: action.payload.quantity });
      }
    },
    incrementItem(state, action: PayloadAction<string>) {
      const item = state.items.find((i) => i.product.id === action.payload);
      if (item) item.quantity += 1;
    },
    decrementItem(state, action: PayloadAction<string>) {
      const item = state.items.find((i) => i.product.id === action.payload);
      if (item && item.quantity > 1) item.quantity -= 1;
    },
    removeItem(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.product.id !== action.payload);
    },
  },
});

export const {
  openCheckout,
  closeCheckout,
  addToCart,
  incrementItem,
  decrementItem,
  removeItem,
} = cartSlice.actions;

export default cartSlice.reducer;
