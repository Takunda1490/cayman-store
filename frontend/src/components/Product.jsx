import React, { useState } from "react";
import "../componentStyles/Product.css";
import { Link } from "react-router-dom";
import Rating from "./Rating";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";

function Product({ product }) {
  const [rating, setRating] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const handleRatingChange = (newRating) => {
    setRating(newRating);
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
            className={`wishlist-btn ${isWishlisted ? "active" : ""}`}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isWishlisted}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsWishlisted(!isWishlisted);
            }}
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
            ${product.price}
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

export default Product;
