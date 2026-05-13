import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find((i) => i.productId === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({
          productId: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          discountPercent: product.discountPercent,
          quantity: 1,
        });
      }
    },
    setQuantity(state, action) {
      const { productId, quantity } = action.payload;
      const line = state.items.find((i) => i.productId === productId);
      if (!line) return;
      line.quantity = Math.max(1, Math.floor(Number(quantity)));
    },
    removeLine(state, action) {
      state.items = state.items.filter((i) => i.productId !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addToCart, setQuantity, removeLine, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
