import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// creating order

export const createOrder = createAsyncThunk(
  "order/createOrder",
  async (order, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-type": "application/json",
        },
      };
      const { data } = await axios.post("/api/v1/new/order", order, config);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Order creation failed.");
    }
  },
);

// getting user orders

export const getAllMyOrders = createAsyncThunk(
  "order/getAllMyOrders",
  async (_, { rejectWithValue }) => {
    try {
      const {data}= await axios.get('/api/v1/orders/user')
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed To Fetch Orders");
    }
  },
);

// getting user order details

export const getOrderDetails = createAsyncThunk(
  "order/getOrderDetails",
  async (orderID, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`/api/v1/orders/${orderID}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed To Fetch order Details");
    }
  },
);

const orderSlice = createSlice({
  name: "order",
  initialState: {
    success: false,
    loading: false,
    error: null,
    orders: [],
    order: {},
  },
  reducers: {
    removeErrors: (state) => {
      state.error = null;
    },
    removeSuccess: (state) => {
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    // user order creation cases
    builder
      .addCase(createOrder.pending, (state) => {
        ((state.loading = true), (state.error = null));
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.order = action.payload.order;
        state.success = action.payload.success;
      })
      .addCase(createOrder.rejected, (state, action) => {
        ((state.loading = false),
          (state.error = action.payload?.message || "Order creation failed"));
      });

    // get all user orders cases
    builder
      .addCase(getAllMyOrders.pending, (state) => {
        ((state.loading = true), (state.error = null));
      })
      .addCase(getAllMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.success = action.payload.success;
      })
      .addCase(getAllMyOrders.rejected, (state, action) => {
        ((state.loading = false),
          (state.error = action.payload?.message || "Failed To Fetch Orders"));
      });

    // get all user order details cases
    builder
      .addCase(getOrderDetails.pending, (state) => {
        ((state.loading = true), (state.error = null));
      })
      .addCase(getOrderDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.order = action.payload.order;
        state.success = action.payload.success;
      })
      .addCase(getOrderDetails.rejected, (state, action) => {
        ((state.loading = false),
          (state.error = action.payload?.message || "Failed To Fetch Order Details"));
      });
  }
});

export const { removeErrors, removeSuccess } = orderSlice.actions;
export default orderSlice.reducer;
