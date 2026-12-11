import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Fetch all products
export const fetchAdminProducts = createAsyncThunk(
  "admin/fetchAdminProducts",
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
  "admin/createProduct",
  async (productData, { rejectWithValue }) => {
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

// Update product
export const updateProduct = createAsyncThunk(
  "admin/updateProduct",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      const link = `/api/v1/admin/product/${id}`;

      const { data } = await axios.put(link, formData, config);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Product update failed");
    }
  },
);

// Delete product
export const deleteProduct = createAsyncThunk(
  "admin/deleteProduct",
  async (productId, { rejectWithValue }) => {
    try {
      const link = `/api/v1/admin/product/${productId}`;

      const { data } = await axios.delete(link);
      return { productId };
    } catch (error) {
      return rejectWithValue(error.response?.data || "Product deletion failed");
    }
  },
);

// Fetch all users
export const fetchUsers = createAsyncThunk(
  "admin/fetchUser",
  async (_, { rejectWithValue }) => {
    try {
      const link = `/api/v1/admin/users`;

      const { data } = await axios.get(link);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed To Fetch Users");
    }
  },
);

// Fetch single users
export const getSingleUser = createAsyncThunk(
  "admin/getSingleUser",
  async (id, { rejectWithValue }) => {
    try {
      const link = `/api/v1/admin/user/${id}`;

      const { data } = await axios.get(link);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed To Fetch User");
    }
  },
);

// Update user role
export const updateUserRole = createAsyncThunk(
  "admin/updateUserRole",
  async ({ userId, role }, { rejectWithValue }) => {
    try {
      const link = `/api/v1/admin/user/${userId}`;

      const { data } = await axios.put(link, { role });
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed To Update User Role",
      );
    }
  },
);

// Delete user profile
export const deleteUser = createAsyncThunk(
  "admin/deleteUser",
  async (userId, { rejectWithValue }) => {
    try {
      const link = `/api/v1/admin/user/${userId}`;

      const { data } = await axios.delete(link);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed To Delete User");
    }
  },
);

// Fetch all orders
export const fetchAllOrders = createAsyncThunk(
  "admin/fetchAllOrders",
  async (_, { rejectWithValue }) => {
    try {
      const link = `/api/v1/admin/orders`;

      const { data } = await axios.get(link);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed To Fetch Orders");
    }
  },
);

// Delete order
export const deleteOrder = createAsyncThunk(
  "admin/deleteOrder",
  async (id, { rejectWithValue }) => {
    try {
      const link = `/api/v1/admin/order/${id}`;

      const { data } = await axios.delete(link);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed To Delete Order");
    }
  },
);

// Update order Status
export const updateOrderStatus = createAsyncThunk(
  "admin/updateOrderStatus",
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      const link = `/api/v1/admin/order/${orderId}`;

      const { data } = await axios.put(link, { status }, config);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to update order status",
      );
    }
  },
);

// Fetch All Reviews
export const fetchProductReviews = createAsyncThunk(
  "admin/fetchProductReviews",
  async (productId, { rejectWithValue }) => {
    try {
      const link = `/api/v1/admin/reviews?productId=${productId}`;

      const { data } = await axios.get(link);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed To Fetch Product Reviews",
      );
    }
  },
);

// Delete Review
export const deleteReview = createAsyncThunk(
  "admin/deleteReview",
  async ({ productId, reviewId }, { rejectWithValue }) => {
    try {
      const link = `/api/v1/admin/reviews?productId=${productId}&id=${reviewId}`;

      const { data } = await axios.delete(link);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed To Delete Reviews",
      );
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
    product: {},
    deleting: {},
    users: [],
    user: {},
    message: null,
    orders: [],
    totalAmount: 0,
    order: {},
    reviews: [],
  },
  reducers: {
    removeErrors: (state) => {
      state.error = null;
    },
    removeSuccess: (state) => {
      state.success = false;
    },
    clearMesssage: (state) => {
      state.message = null;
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
      .addCase(createProduct.pending, (state) => {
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

    // admin update product cases
    builder
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = action.payload.success;
        state.product = action.payload.product;
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Product update failed";
      });

    // admin delete product cases
    builder
      .addCase(deleteProduct.pending, (state, action) => {
        const productId = action.meta.arg;
        state.deleting[productId] = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        const productId = action.payload.productId;
        state.deleting[productId] = false;
        state.products = state.products.filter(
          (product) => product._id !== productId,
        );
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        const productId = action.meta.arg;
        state.deleting[productId] = false;
        state.error = action.payload || "Product deletion failed";
      });

    // admin fetch users cases
    builder
      .addCase(fetchUsers.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed To Fetch Users";
      });

    // admin fetch single user cases
    builder
      .addCase(getSingleUser.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSingleUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
      })
      .addCase(getSingleUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed To Fetch User";
      });

    // admin update user role cases
    builder
      .addCase(updateUserRole.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload.message;
      })
      .addCase(updateUserRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed To Update User Role";
      });

    // admin delete user cases
    builder
      .addCase(deleteUser.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed To Delete User";
      });

    // admin fetch all orders cases
    builder
      .addCase(fetchAllOrders.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.totalAmount = action.payload.totalAmount;
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed To Fetch Orders";
      });

    //admin delete order cases
    builder
      .addCase(deleteOrder.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(deleteOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed To Delete Order";
      });

    //admin update order status cases
    builder
      .addCase(updateOrderStatus.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.success = action.payload.success;
        state.order = action.payload.order;
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update order status";
      });

    //admin fetch reviews cases
    builder
      .addCase(fetchProductReviews.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.success = action.payload.success;
        state.reviews = action.payload.reviews;
      })
      .addCase(fetchProductReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed To Fetch Product Reviews";
      });

    // admin delete review
    builder
      .addCase(deleteReview.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.loading = false;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(deleteReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed To Delete Review";
      });

    /* builder
      .addCase(getSingleUser.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSingleUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
      })
      .addCase(getSingleUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed To Fetch User";
      }); */
  },
});

export const { removeErrors, removeSuccess, clearMesssage } =
  adminSlice.actions;
export default adminSlice.reducer;
