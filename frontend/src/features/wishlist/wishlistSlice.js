import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const normalizeProduct = (product) => {
  if (!product) return null;
  const id = product._id || product.id || product.product;
  if (!id) return null;
  let imageUrl = "";
  if (typeof product.image === "string") {
    imageUrl = product.image;
  } else if (Array.isArray(product.image) && product.image.length > 0) {
    imageUrl = product.image[0]?.url || "";
  }
  return {
    _id: id,
    name: product.name || "",
    price: product.price ?? 0,
    image: imageUrl,
    stock: product.stock ?? 0,
    ratings: product.ratings ?? 0,
    numOfReviews: product.numOfReviews ?? 0,
  };
};

const persist = (items) => {
  try {
    localStorage.setItem("wishlistItems", JSON.stringify(items));
  } catch {
    // storage unavailable (private mode / quota) - wishlist still works in-memory
  }
};

const loadLocal = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("wishlistItems"));
    return Array.isArray(parsed) ? parsed.map(normalizeProduct).filter(Boolean) : [];
  } catch {
    return [];
  }
};

// Toggle via API when authenticated; otherwise toggle locally (guest, like cart).
export const toggleWishlistItem = createAsyncThunk(
  "wishlist/toggleWishlistItem",
  async (product, { getState, rejectWithValue }) => {
    const item = normalizeProduct(product);
    if (!item?._id) return rejectWithValue("Invalid product");
    const isAuthenticated = getState().user?.isAuthenticated;
    if (!isAuthenticated) {
      return { local: true, item };
    }
    try {
      const { data } = await axios.post(`/api/v1/wishlist/${item._id}`);
      return {
        local: false,
        added: data.added,
        message: data.message,
        wishlist: (data.wishlist || []).map(normalizeProduct).filter(Boolean),
        item,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data || "Could not update wishlist");
    }
  },
);

// Fetch server wishlist when authenticated and merge/sync any guest-local items up.
export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (_, { getState, rejectWithValue }) => {
    const isAuthenticated = getState().user?.isAuthenticated;
    const localItems = getState().wishlist?.wishlistItems || [];
    if (!isAuthenticated) {
      return { wishlist: localItems, local: true };
    }
    try {
      const { data } = await axios.get("/api/v1/wishlist");
      let wishlist = (data.wishlist || []).map(normalizeProduct).filter(Boolean);
      const serverIds = new Set(wishlist.map((i) => i._id));
      const missing = localItems.filter((i) => !serverIds.has(i._id));
      if (missing.length) {
        for (const item of missing) {
          try {
            const res = await axios.post(`/api/v1/wishlist/${item._id}`);
            if (res.data?.wishlist) {
              wishlist = res.data.wishlist.map(normalizeProduct).filter(Boolean);
            }
          } catch {
            // keep local copy even if a sync call fails
          }
        }
      }
      // Union so nothing disappears if server response is stale
      const byId = new Map(wishlist.map((i) => [i._id, i]));
      localItems.forEach((i) => {
        if (!byId.has(i._id)) byId.set(i._id, i);
      });
      return { wishlist: [...byId.values()], local: false };
    } catch (error) {
      return rejectWithValue(error.response?.data || "Could not load wishlist");
    }
  },
);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: {
    wishlistItems: loadLocal(),
    loading: false,
    error: null,
    success: false,
    message: null,
  },
  reducers: {
    removeErrors: (state) => {
      state.error = null;
    },
    removeMessage: (state) => {
      state.message = null;
    },
    clearWishlist: (state) => {
      state.wishlistItems = [];
      try {
        localStorage.removeItem("wishlistItems");
      } catch {}
    },
    // Synchronous local toggle (used for guests / wishlist-page remove fallback)
    toggleLocalWishlist: (state, action) => {
      const item = normalizeProduct(action.payload);
      if (!item) return;
      const exists = state.wishlistItems.some((i) => i._id === item._id);
      state.wishlistItems = exists
        ? state.wishlistItems.filter((i) => i._id !== item._id)
        : [...state.wishlistItems, item];
      state.message = exists
        ? `${item.name} removed from wishlist`
        : `${item.name} added to wishlist`;
      state.success = true;
      persist(state.wishlistItems);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(toggleWishlistItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = true;
        if (action.payload.local) {
          const item = action.payload.item;
          const exists = state.wishlistItems.some((i) => i._id === item._id);
          state.wishlistItems = exists
            ? state.wishlistItems.filter((i) => i._id !== item._id)
            : [...state.wishlistItems, item];
          state.message = exists
            ? `${item.name} removed from wishlist`
            : `${item.name} added to wishlist`;
        } else if (Array.isArray(action.payload.wishlist)) {
          state.wishlistItems = action.payload.wishlist;
          state.message =
            action.payload.message ||
            (action.payload.added ? "Added to wishlist" : "Removed from wishlist");
        }
        persist(state.wishlistItems);
      })
      .addCase(toggleWishlistItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Could not update wishlist";
      })
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        if (Array.isArray(action.payload.wishlist)) {
          state.wishlistItems = action.payload.wishlist;
          persist(state.wishlistItems);
        }
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Could not load wishlist";
      });
  },
});

export const {
  removeErrors,
  removeMessage,
  clearWishlist,
  toggleLocalWishlist,
} = wishlistSlice.actions;
export default wishlistSlice.reducer;
