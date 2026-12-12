import React, { useEffect } from "react";
import Home from "./pages/Home";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ProductDetails from "./pages/ProductDetails";
import Products from "./pages/Products";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import Register from "./User/Register";
import Login from "./User/Login";
import UserDashboard from "./User/UserDashboard";
import { useDispatch, useSelector } from "react-redux";
import { loadUser } from "./features/user/userSlice";
import Profile from "./User/Profile";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import UpdatePassword from "./User/UpdatePassword";
import ForgotPassword from "./User/ForgotPassword";
import ResetPassword from "./User/ResetPassword";
import OrderConfirm from "./Cart/OrderConfirm";
import Payment from "./Cart/Payment";
import Cart from "./Cart/Cart";
import Shipping from "./Cart/Shipping";
import PaymentSuccess from "./Cart/PaymentSuccess";
import MyOrders from "./Orders/MyOrders";
import OrderDetails from "./Orders/OrderDetails";
import Dashboard from "./Admin/Dashboard";
import UpdateProfile from "./User/UpdateProfile";
import ProductsList from "./Admin/ProductsList";
import CreateProduct from "./Admin/CreateProduct";
import UpdateProduct from "./Admin/UpdateProduct";
import UsersList from "./Admin/UsersList";
import UpdateRole from "./Admin/UpdateRole";
import OrdersList from "./Admin/OrdersList";
import UpdateOrder from "./Admin/UpdateOrder";
import ProductReviews from "./Admin/ProductReviews";
import ReviewsList from "./Admin/ReviewsList";
import CategoriesList from "./Admin/CategoriesList";
import CarouselList from "./Admin/CarouselList";
import Wishlist from "./pages/Wishlist";
import { fetchWishlist } from "./features/wishlist/wishlistSlice";


function App() {
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(loadUser());
      dispatch(fetchWishlist());
    }
  }, [dispatch, isAuthenticated]);

  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:keyword" element={<Products />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/profile"
          element={<ProtectedRoute element={<Profile />} />}
        />
        <Route
          path="/profile/update"
          element={<ProtectedRoute element={<UpdateProfile />} />}
        />
        <Route
          path="/password/update"
          element={<ProtectedRoute element={<UpdatePassword />} />}
        />
        <Route path="/password/forgot" element={<ForgotPassword />} />
        <Route path="/reset/:token" element={<ResetPassword />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route
          path="/shipping"
          element={<ProtectedRoute element={<Shipping />} />}
        />
        <Route
          path="/order/confirm"
          element={<ProtectedRoute element={<OrderConfirm />} />}
        />
        <Route
          path="/process/payment"
          element={<ProtectedRoute element={<Payment />} />}
        />
        <Route
          path="/paymentSuccess"
          element={<ProtectedRoute element={<PaymentSuccess />} />}
        />
        <Route
          path="/orders/user"
          element={<ProtectedRoute element={<MyOrders />} />}
        />
        <Route
          path="/order/:orderID"
          element={<ProtectedRoute element={<OrderDetails />} />}
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={<ProtectedRoute element={<Dashboard />} adminOnly={true} />}
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute element={<ProductsList />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/product/create"
          element={
            <ProtectedRoute element={<CreateProduct />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/product/:updateId"
          element={
            <ProtectedRoute element={<UpdateProduct />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/users"
          element={<ProtectedRoute element={<UsersList />} adminOnly={true} />}
        />
        <Route
          path="/admin/user/:userId"
          element={<ProtectedRoute element={<UpdateRole />} adminOnly={true} />}
        />
        <Route
          path="/admin/orders"
          element={<ProtectedRoute element={<OrdersList />} adminOnly={true} />}
        />
        <Route
          path="/admin/order/:orderId"
          element={
            <ProtectedRoute element={<UpdateOrder />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/reviews"
          element={
            <ProtectedRoute element={<ReviewsList />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute element={<CategoriesList />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/carousel"
          element={
            <ProtectedRoute element={<CarouselList />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/reviews/:productId"
          element={
            <ProtectedRoute element={<ProductReviews />} adminOnly={true} />
          }
        />
      </Routes>
      {isAuthenticated && <UserDashboard />}
    </Router>
  );
}

export default App;
