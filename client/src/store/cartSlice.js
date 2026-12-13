import { createSlice } from '@reduxjs/toolkit';

const normalizeImage = (img) => {
  if (!img) return '/images/product/macbook.jpg';
  if (img.startsWith('/images/') && !img.startsWith('/images/product/') && !img.startsWith('/images/category/') && !img.startsWith('/images/payment/') && !img.startsWith('/images/switch/')) {
    const file = img.split('/').pop();
    return `/images/product/${file}`;
  }
  return img;
};

const loadCart = () => {
  try {
    const raw = JSON.parse(localStorage.getItem('techmart_cart') || '[]');
    return raw.map((item) => ({ ...item, image: normalizeImage(item.image) }));
  } catch {
    return [];
  }
};

const saveCart = (items) => {
  localStorage.setItem('techmart_cart', JSON.stringify(items));
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadCart()
  },
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;
      const existing = state.items.find((i) => i.id === product.id);
      if (existing) {
        if (existing.quantity < product.stock) {
          existing.quantity += 1;
        }
      } else if (product.stock > 0) {
        state.items.push({ ...product, quantity: 1 });
      }
      saveCart(state.items);
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.id !== id);
      } else {
        const target = state.items.find((i) => i.id === id);
        if (target) {
          target.quantity = Math.min(quantity, target.stock);
        }
      }
      saveCart(state.items);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      saveCart(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      saveCart(state.items);
    }
  }
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
