import { createSlice } from '@reduxjs/toolkit';

const normalizeImage = (img) => {
  if (!img) return '/images/product/macbook.jpg';
  if (img.startsWith('/images/') && !img.startsWith('/images/product/') && !img.startsWith('/images/category/') && !img.startsWith('/images/payment/') && !img.startsWith('/images/switch/')) {
    const file = img.split('/').pop();
    return `/images/product/${file}`;
  }
  return img;
};

const loadWishlist = () => {
  try {
    const raw = JSON.parse(localStorage.getItem('techmart_wishlist') || '[]');
    return raw.map((item) => ({ ...item, image: normalizeImage(item.image) }));
  } catch {
    return [];
  }
};

const saveWishlist = (items) => {
  localStorage.setItem('techmart_wishlist', JSON.stringify(items));
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: loadWishlist()
  },
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload;
      const exists = state.items.some((i) => i.id === product.id);
      if (exists) {
        state.items = state.items.filter((i) => i.id !== product.id);
      } else {
        state.items.push(product);
      }
      saveWishlist(state.items);
    },
    removeFromWishlist: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      saveWishlist(state.items);
    }
  }
});

export const { toggleWishlist, removeFromWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
