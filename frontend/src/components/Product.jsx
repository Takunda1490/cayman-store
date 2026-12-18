import React, { useState } from "react";
import "../componentStyles/Product.css";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import Rating from "./Rating";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import { toggleWishlistItem } from "../features/wishlist/wishlistSlice";

function Product({ product }) {
  const [rating, setRating] = useState(0);
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist?.wishlistItems || []);
  const wishlistLoading = useSelector((state) => state.wishlist?.loading);
  const isWishlisted = wishlistItems.some((item) => item._id === product._id);

  const handleRatingChange = (newRating) => {
    setRating(newRating);
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (wishlistLoading) return;
    toast[isWishlisted ? "info" : "success"](
      isWishlisted
        ? `${product.name} removed from wishlist`
        : `${product.name} added to wishlist`,
      { position: "top-center", autoClose: 2000 },
    );
    dispatch(toggleWishlistItem(product));
  };

  const discount = product.discountPercentage
    ? Math.round(product.discountPercentage)
    : null;

  return (
    <Link to={`/product/${product._id}`} className="product_id" aria-label={`View ${product.name}`}>
      <div className="product-card">
        {discount && (
          <span className="product-badge">-{discount}%</span>
        )}
        <div className="product-image-wrapper">
          <img
            src={product.image?.[0]?.url || product.image}
            alt={product.name}
            className="product-image-card"
            loading="lazy"
          />
          <button
            type="button"
            className={`wishlist-btn ${isWishlisted ? "active" : ""}`}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isWishlisted}
            disabled={wishlistLoading}
            onClick={handleToggleWishlist}
          >
            {isWishlisted ? (
              <FavoriteIcon className="wishlist-icon" />
            ) : (
              <FavoriteBorderIcon className="wishlist-icon" />
            )}
          </button>
        </div>
        <div className="product-details">
          <div className="product-top">
            <h3 className="product-title">{product.name}</h3>
            <LocalOfferIcon className="product-tag-icon" />
          </div>
          <p className="home-price">
            ${product.price.toFixed(2)}
            {discount && (
              <span className="original-price">${(product.price / (1 - discount / 100)).toFixed(2)}</span>
            )}
          </p>
          <div className="rating_container">
            <Rating value={product.ratings} onRatingChange={handleRatingChange} disabled={true} />
          </div>
          <span className="productCartSpan">
            ({product.numOfReviews}{product.numOfReviews === 1 ? " Review" : " Reviews"})
          </span>
          <button className="add-to-cart">View Details</button>
        </div>
      </div>
    </Link>
  );
}

export default React.memo(Product);
