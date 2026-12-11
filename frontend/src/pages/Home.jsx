import React, { useEffect, useState } from "react";
import "../pageStyles/Home.css";
import Navbar from "../components/Navbar";
import ImageSlider from "../components/ImageSlider";
import Loader from "../components/Loader";
import Product from "../components/Product";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { getProduct, removeErrors } from "../features/products/productSlice";
import { toast } from "react-toastify";

function Home() {
  const { loading, error, products, productCount } = useSelector(
    (state) => state.product
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/products");
    }
  };

  useEffect(() => {
    dispatch(getProduct({ keyword: "" }));
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error.message, { position: "top-center", autoClose: 3000 });
      dispatch(removeErrors());
    }
  }, [dispatch, error]);

  const featured = products.slice(0, 8);

  return (
    <>
      <PageTitle title="Home - Ecommerce Website" />
      <Navbar />
      <ImageSlider />

      {/* Hero / Promo strip */}
      <section className="promo-section">
        <div className="promo-card">
          <div className="promo-content">
            <span className="promo-badge">Free Shipping</span>
            <h2 className="promo-title">Orders over $50</h2>
            <p className="promo-text">
              Shop your favorites and enjoy free delivery on all orders over
              $50.
            </p>
            <Link to="/products" className="promo-btn">
              Shop now <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="home-container">
        <div className="home-header">
          <h2 className="home-heading">
            Trending <span>Now</span>
          </h2>
          <form className="home-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
          <Link to="/products" className="view-all-btn">
            View all products <span aria-hidden="true">→</span>
          </Link>
        </div>

        {loading ? (
          <Loader className="page-loader" />
        ) : (
          <>
            <div className="home-product-container">
              {products.length > 0 ? (
                featured.map((product) => (
                  <Product product={product} key={product._id} />
                ))
              ) : (
                <p className="empty-msg">No products available.</p>
              )}
            </div>

            {products.length > 0 && products.length > 8 && (
              <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
                <Link to="/products" className="view-all-btn">
                  Browse all {productCount} products <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Home;
