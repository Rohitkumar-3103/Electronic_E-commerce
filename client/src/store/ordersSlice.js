import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../api.js';
import { fetchProducts } from './productsSlice.js';

export const fetchOrders = createAsyncThunk('orders/fetchOrders', async () => {
  const orders = await apiRequest('/orders');
  return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
});

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async (
    { userId, customerName, customerEmail, shippingAddress, paymentMethod, cartItems },
    { dispatch }
  ) => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 5000 ? 0 : 199;
    const total = Number((subtotal + shipping).toFixed(2));

    const newOrder = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({
        id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
        userId,
        customerName,
        customerEmail,
        shippingAddress,
        paymentMethod,
        items: cartItems.map((i) => ({
          productId: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image
        })),
        subtotal,
        shipping,
        total,
        status: 'Processing',
        createdAt: new Date().toISOString()
      })
    });

    dispatch(fetchProducts());
    return newOrder;
  }
);

export const verifyRazorpayOrder = createAsyncThunk(
  'orders/verifyRazorpayOrder',
  async (payload, { dispatch }) => {
    const order = await apiRequest('/payments/verify', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    dispatch(fetchProducts());
    return order;
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ id, status }) => {
    return apiRequest(`/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    items: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(verifyRazorpayOrder.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.items.findIndex((o) => o.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      });
  }
});

export default ordersSlice.reducer;
