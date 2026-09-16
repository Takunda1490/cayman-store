import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";

// Fetch all products
export const fetchAdminProducts = createAsyncThunk(
  "product/fetchAdminProducts",
  async (_, { rejectWithValue }) => {
    try {
      const link = "/api/v1/admin/products";

      const { data } = await axios.get(link);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while fetching products",
      );
    }
  },
);

// Create product
export const createProduct = createAsyncThunk(
  "product/createProduct",
  async (productData_, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      const link = "/api/v1/admin/product/create";

      const { data } = await axios.post(link, productData, config);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Product creation failed");
    }
  },
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    products: [],
    success: false,
    loading: false,
    error: null,
  },
  reducers: {
    removeErrors: (state) => {
      state.error = null;
    },
    removeSuccess: (state) => {
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    // admin get product cases
    builder
      .addCase(fetchAdminProducts.pending, (state) => {
        ((state.loading = true), (state.error = null));
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching products";
      });

    // admin create product cases
    builder
      .addCase(createProduct, pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = action.payload.success;
        state.products.push(action.payload.product);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Product creation failed";
      });

    // admin create review cases
    builder
      .addCase(createReview, pending, (state) => {
        state.reviewLoading = true;
        state.error = null;
      })
      .addCase(createReview.fulfilled, (state, action) => {
        state.reviewloading = false;
        state.reviewSuccess = true;
      })
      .addCase(createReview.rejected, (state, action) => {
        state.reviewLoading = false;
        state.error = action.payload || "Something went wrong";
      });
  },
});

export const { removeErrors, removeSuccess } = adminSlice.actions;
export default adminSlice.reducer;
