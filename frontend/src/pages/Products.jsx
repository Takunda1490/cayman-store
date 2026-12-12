import React from "react";
import "../pageStyles/Products.css";
import PageTitle from "../components/PageTitle";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useDispatch, useSelector } from "react-redux";
import Product from "../components/Product";
import { useEffect, useState } from "react";
import { getProduct, removeErrors } from "../features/products/productSlice";
import Loader from "../components/Loader";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import NoProducts from "../components/NoProducts";
import Pagination from "../components/Pagination";
import axios from "axios";

function Products() {
  const { loading, error, products, resultsPerPage, productCount } =
    useSelector((state) => state.product);
  const dispatch = useDispatch();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const keyword = searchParams.get("keyword");
  const category = searchParams.get("category");

  const pageFromURL = parseInt(searchParams.get("page"), 10) || 1;
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(pageFromURL);
  const [searchQuery, setSearchQuery] = useState(keyword || "");
  const [categories, setCategories] = useState([]);
  const handleSearch = (e) => {
    e.preventDefault();
    const newSearchParams = new URLSearchParams(location.search);
    newSearchParams.delete("page");
    if (searchQuery.trim()) newSearchParams.set("keyword", searchQuery.trim());
    else newSearchParams.delete("keyword");
    navigate(`?${newSearchParams.toString()}`);
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await axios.get("/api/v1/categories");
        const list = (data.categories || data || []).map((c) => (typeof c === "string" ? c : c.name)).filter(Boolean);
        if (list.length) setCategories([...new Set(list)]);
      } catch {
        // fallback handled by product-derived categories below
      }
    };
    fetchCategories();
  }, []);

  const productCategories = products.flatMap((p) => (Array.isArray(p.category) ? p.category : [p.category])).filter(Boolean);
  const displayCategories = categories.length ? categories : [...new Set(productCategories)];

  useEffect(() => {
    dispatch(getProduct({ keyword, page: currentPage, category }));
  }, [dispatch, keyword, currentPage, category]);

  useEffect(() => {
    if (error) {
      toast.error(
        error.message,
        { position: "top-center" },
        { autoClose: 3000 },
      );
      dispatch(removeErrors());
    }
  }, [dispatch, error]);

  const handlePageChange = (page) => {
    if (page !== currentPage) {
      setCurrentPage(page);
      const newSearchParams = new URLSearchParams(location.search);
      if (page === 1) {
        newSearchParams.delete("page");
      } else {
        newSearchParams.set("page", page);
      }
      navigate(`?${newSearchParams.toString()}`);
    }
  };

  const handleCategoryClick = (category) => {
    const newSearchParams = new URLSearchParams(location.search);
    newSearchParams.delete("page");
    if (category) newSearchParams.set("category", category);
    else newSearchParams.delete("category");
    navigate(`?${newSearchParams.toString()}`);
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <PageTitle title="All Products" />
          <Navbar />
          <div className="products-layout">
            <div className="filter-section">
              <details className="filter-details" open>
                <summary className="filter-heading">CATEGORIES</summary>
                <ul>
                  <li onClick={() => handleCategoryClick(null)}>All</li>
                  {displayCategories.map((cat) => {
                    return (
                      <li
                        key={cat}
                        onClick={() => handleCategoryClick(cat)}
                      >
                        {" "}
                        {cat}
                      </li>
                    );
                  })}
                </ul>
              </details>
            </div>
            <div className="products-section">
              <form className="products-search" onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit">Search</button>
              </form>
              {products.length > 0 ? (
                <div className="products-product-container">
                  {products.map((product) => (
                    <Product key={product._id} product={product} />
                  ))}
                </div>
              ) : (
                <NoProducts keyword={keyword} />
              )}
              <Pagination
                currentPage={currentPage}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
          <Footer />
        </>
      )}
    </>
  );
}

export default Products;
