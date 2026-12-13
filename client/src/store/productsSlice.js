import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../api.js';

export const fetchProducts = createAsyncThunk('products/fetchProducts', async () => {
  return apiRequest('/products');
});

export const createProduct = createAsyncThunk('products/createProduct', async (product) => {
  return apiRequest('/products', {
    method: 'POST',
    body: JSON.stringify({
      ...product,
      id: String(Date.now()),
      rating: 5.0,
      reviewsCount: 0
    })
  });
});

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, updates }) => {
    return apiRequest(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }
);

export const deleteProduct = createAsyncThunk('products/deleteProduct', async (id) => {
  await apiRequest(`/products/${id}`, { method: 'DELETE' });
  return id;
});

export const addProductReview = createAsyncThunk(
  'products/addProductReview',
  async ({ productId, userName, rating, comment }) => {
    return apiRequest(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ userName, rating, comment })
    });
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    loading: false,
    error: null,
    selectedCategory: 'All',
    searchQuery: '',
    sortBy: ''
  },
  reducers: {
    setCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const idx = state.items.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload);
      })
      .addCase(addProductReview.fulfilled, (state, action) => {
        const idx = state.items.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      });
  }
});

export const { setCategory, setSearchQuery, setSortBy } = productsSlice.actions;
export default productsSlice.reducer;
