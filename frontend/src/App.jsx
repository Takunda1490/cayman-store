import React, { useEffect, lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadUser } from "./features/user/userSlice";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import Loader from "./components/Loader";
import { fetchWishlist } from "./features/wishlist/wishlistSlice";

const Home = lazy(() => import("./pages/Home"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Products = lazy(() => import("./pages/Products"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const Register = lazy(() => import("./User/Register"));
const Login = lazy(() => import("./User/Login"));
const UserDashboard = lazy(() => import("./User/UserDashboard"));
const Profile = lazy(() => import("./User/Profile"));
const UpdatePassword = lazy(() => import("./User/UpdatePassword"));
const ForgotPassword = lazy(() => import("./User/ForgotPassword"));
const ResetPassword = lazy(() => import("./User/ResetPassword"));
const OrderConfirm = lazy(() => import("./Cart/OrderConfirm"));
const Payment = lazy(() => import("./Cart/Payment"));
const Cart = lazy(() => import("./Cart/Cart"));
const Shipping = lazy(() => import("./Cart/Shipping"));
const PaymentSuccess = lazy(() => import("./Cart/PaymentSuccess"));
const MyOrders = lazy(() => import("./Orders/MyOrders"));
const OrderDetails = lazy(() => import("./Orders/OrderDetails"));
const Dashboard = lazy(() => import("./Admin/Dashboard"));
const UpdateProfile = lazy(() => import("./User/UpdateProfile"));
const ProductsList = lazy(() => import("./Admin/ProductsList"));
const CreateProduct = lazy(() => import("./Admin/CreateProduct"));
const UpdateProduct = lazy(() => import("./Admin/UpdateProduct"));
const UsersList = lazy(() => import("./Admin/UsersList"));
const UpdateRole = lazy(() => import("./Admin/UpdateRole"));
const OrdersList = lazy(() => import("./Admin/OrdersList"));
const UpdateOrder = lazy(() => import("./Admin/UpdateOrder"));
const ProductReviews = lazy(() => import("./Admin/ProductReviews"));
const ReviewsList = lazy(() => import("./Admin/ReviewsList"));
const CategoriesList = lazy(() => import("./Admin/CategoriesList"));
const CarouselList = lazy(() => import("./Admin/CarouselList"));
const Wishlist = lazy(() => import("./pages/Wishlist"));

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
      <Suspense fallback={<Loader />}>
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
      </Suspense>
      {isAuthenticated && <UserDashboard />}
    </Router>
  );
}

export default App;
