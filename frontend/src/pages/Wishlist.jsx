import React, { useEffect } from "react";
import "../pageStyles/Products.css";
import "../pageStyles/Wishlist.css";
import PageTitle from "../components/PageTitle";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Product from "../components/Product";
import Loader from "../components/Loader";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  fetchWishlist,
  removeErrors,
} from "../features/wishlist/wishlistSlice";

function Wishlist() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.user);
  const { wishlistItems, loading, error } = useSelector(
    (state) => state.wishlist,
  );

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (error) {
      toast.error(error?.message || "Could not load wishlist", {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeErrors());
    }
  }, [dispatch, error]);

  return (
    <>
      <PageTitle title="My Wishlist" />
      <Navbar />
      {loading && wishlistItems.length === 0 ? (
        <Loader />
      ) : wishlistItems.length === 0 ? (
        <div className="empty-wishlist-container">
          <p className="empty-wishlist-message">Your wishlist is empty</p>
          <p className="empty-wishlist-submessage">
            Tap the heart on any product to save it here.
          </p>
          <Link to="/products" className="viewProducts">
            View Products
          </Link>
        </div>
      ) : (
        <div className="wishlist-page">
          <h2 className="wishlist-heading">
            My Wishlist ({wishlistItems.length})
          </h2>
          <div className="products-product-container">
            {wishlistItems.map((product) => (
              <Product key={product._id} product={product} />
            ))}
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}

export default Wishlist;
