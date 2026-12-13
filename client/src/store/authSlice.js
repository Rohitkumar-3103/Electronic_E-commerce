import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../api.js';

const savedUser = (() => {
  try {
    return JSON.parse(localStorage.getItem('techmart_user') || 'null');
  } catch {
    return null;
  }
})();

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const user = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem('techmart_user', JSON.stringify(user));
      return user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const sendSignupOtp = createAsyncThunk(
  'auth/sendSignupOtp',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      return await apiRequest('/auth/send-signup-otp', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const verifySignupOtp = createAsyncThunk(
  'auth/verifySignupOtp',
  async ({ name, email, password, emailOtp }, { rejectWithValue }) => {
    try {
      const user = await apiRequest('/auth/verify-signup-otp', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, emailOtp })
      });
      localStorage.setItem('techmart_user', JSON.stringify(user));
      return user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      return await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const verifyEmailToken = createAsyncThunk(
  'auth/verifyEmailToken',
  async (token, { rejectWithValue }) => {
    try {
      const user = await apiRequest(`/auth/verify/${encodeURIComponent(token)}`);
      localStorage.setItem('techmart_user', JSON.stringify(user));
      return user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const socialLoginUser = createAsyncThunk(
  'auth/socialLoginUser',
  async (provider, { rejectWithValue }) => {
    try {
      const user = await apiRequest('/auth/social', {
        method: 'POST',
        body: JSON.stringify({ provider })
      });
      localStorage.setItem('techmart_user', JSON.stringify(user));
      return user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const completeOAuthLogin = createAsyncThunk(
  'auth/completeOAuthLogin',
  async (token, { rejectWithValue }) => {
    try {
      const user = await apiRequest('/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const fullUser = { ...user, token };
      localStorage.setItem('techmart_user', JSON.stringify(fullUser));
      return fullUser;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchUsers = createAsyncThunk('auth/fetchUsers', async () => {
  return apiRequest('/users');
});

export const updateUserRole = createAsyncThunk(
  'auth/updateUserRole',
  async ({ id, role }) => {
    return apiRequest(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ role })
    });
  }
);

export const deleteUser = createAsyncThunk('auth/deleteUser', async (id) => {
  await apiRequest(`/users/${id}`, { method: 'DELETE' });
  return id;
});

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async ({ id, name, avatar, address, city, zipCode }, { rejectWithValue }) => {
    try {
      const user = await apiRequest(`/users/${id}/profile`, {
        method: 'PUT',
        body: JSON.stringify({ name, avatar, address, city, zipCode })
      });
      localStorage.setItem('techmart_user', JSON.stringify(user));
      return user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const addSavedAddress = createAsyncThunk(
  'auth/addSavedAddress',
  async ({ id, addressData }, { rejectWithValue }) => {
    try {
      const user = await apiRequest(`/users/${id}/addresses`, {
        method: 'POST',
        body: JSON.stringify(addressData)
      });
      localStorage.setItem('techmart_user', JSON.stringify(user));
      return user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteSavedAddress = createAsyncThunk(
  'auth/deleteSavedAddress',
  async ({ id, addressId }, { rejectWithValue }) => {
    try {
      const user = await apiRequest(`/users/${id}/addresses/${addressId}`, {
        method: 'DELETE'
      });
      localStorage.setItem('techmart_user', JSON.stringify(user));
      return user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: savedUser,
    users: [],
    loading: false,
    error: null
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.error = null;
      localStorage.removeItem('techmart_user');
    },
    clearAuthError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(sendSignupOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendSignupOtp.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(sendSignupOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(verifySignupOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifySignupOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(verifySignupOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(verifyEmailToken.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyEmailToken.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(verifyEmailToken.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(socialLoginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(socialLoginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(socialLoginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(completeOAuthLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(completeOAuthLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(completeOAuthLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.users = action.payload;
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const idx = state.users.findIndex((u) => u.id === action.payload.id);
        if (idx !== -1) state.users[idx] = action.payload;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((u) => u.id !== action.payload);
      })
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(addSavedAddress.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(deleteSavedAddress.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  }
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
