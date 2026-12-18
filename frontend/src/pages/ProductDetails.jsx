import React from "react";
import "../pageStyles/ProductDetails.css";
import PageTitle from "../components/PageTitle";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Rating from "../components/Rating";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { useEffect } from "react";
import {
  createReview,
  getProductDetails,
  removeErrors,
  removeSuccess,
} from "../features/products/productSlice";
import Loader from "../components/Loader";
import { addItemsToCart, removeMessage } from "../features/cart/cartSlice";
import { toggleWishlistItem } from "../features/wishlist/wishlistSlice";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { toast } from "react-toastify";

function ProductDetails() {
  const [userRating, setUserRating] = useState(0);
  const [comment, setComment] = useState("")
  const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState("");

  const handleRatingChange = (newRating) => {
    setUserRating(newRating);
  };

  const { loading, error, product,reviewSuccess, reviewLoading } = useSelector((state) => state.product);
  const {loading: cartLoading, error: cartError, success,message,} = useSelector((state) => state.cart);
  const wishlistItems = useSelector((state) => state.wishlist?.wishlistItems || []);
  const wishlistLoading = useSelector((state) => state.wishlist?.loading);
  const dispatch = useDispatch();
  const { id } = useParams();

  useEffect(() => {
    if (id) {
      dispatch(getProductDetails(id));
    }
    return () => {
      dispatch(removeErrors());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      toast.error(
        error.message,
        { position: "top-center" },
        { autoClose: 3000 },
      );
      dispatch(removeErrors());
    }
    if (cartError) {
      toast.error(
        cartError,
        { position: "top-center" },
        { autoClose: 3000 },
      );
      dispatch(removeErrors());
    }
  }, [dispatch, error,cartError]);

  useEffect(() => {
    if (success) {
      toast.success(
        message,
        { position: "top-center" },
        { autoClose: 3000 },
      );
      dispatch(removeMessage());
    }
  }, [dispatch, success, message]);

  

  const decreaseQuantity = () => {
    if (quantity <= 1) {
      (toast.error("Quantity cannot be less than one!"), dispatch(removeErrors()));
      return;
    }
    setQuantity((qty) => qty - 1);
  };

  const increaseQuantity = () => {
    if (product.stock <= quantity) {
      (toast.error("Cannot exceed available stock!"), dispatch(removeErrors()));
      return;
    }
    setQuantity((qty) => qty + 1);
  };

  const addToCart = ()=>{
    dispatch(addItemsToCart({id, quantity}))
  };

  const isWishlisted = wishlistItems.some((item) => item._id === product?._id);
  const handleToggleWishlist = () => {
    if (wishlistLoading || !product) return;
    toast[isWishlisted ? "info" : "success"](
      isWishlisted
        ? `${product.name} removed from wishlist`
        : `${product.name} added to wishlist`,
      { position: "top-center", autoClose: 2000 },
    );
    dispatch(toggleWishlistItem(product));
  };

  const handleReviewSubmit= (e)=>{
    e.preventDefault()
    if(!userRating){
      toast.error(
        "Please select a rating",
        { position: "top-center" },
        { autoClose: 3000 },
      );
      return
    }
    dispatch(createReview({
      rating:userRating,
      comment,
      productId:id
    }))
  }

  useEffect(()=>{
    if(reviewSuccess){
      toast.success(
        "Review submitted successfully",
        { position: "top-center" },
        { autoClose: 3000 },
      );
      setUserRating(0)
      setComment("")
      dispatch(removeSuccess())
      dispatch(getProductDetails(id))
    }
  },[dispatch,reviewSuccess,id])

  useEffect(()=>{
    if(product && product.image && product.image.length>0 ){
      setSelectedImage(product.image[0].url)
    }
  })

  if (loading) {
    return (
      <>
        <Navbar />
        <Loader />
        <Footer />
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Navbar />
        <PageTitle title={`Product Details`} />
        <Footer />
      </>
    );
  }

  return (
    <>
      <PageTitle title={`${product.name} - Details`} />
      <Navbar />
      <div className="product-details-container">
        <div className="product-detail-container">
          <div className="product-image-container">
            <img
              src={selectedImage || null}
              alt={product.name}
              className="product-detail-image"
            />
            {product.image.length>1 && (<div className="product-thumbnails">
              {product.image.map((img, index) => (
                <img
                  src={img.url}
                  alt={`Thumbnail ${index+1}`}
                  className="thumbnail-image"
                  loading="lazy"
                  onClick={()=>setSelectedImage(img.url)}
                />
              ))}
            </div>)}
          </div>

          <div className="product-info">
            <h2>{product.name}</h2>
            <p className="product-description">{product.description}</p>
            <p className="product-price">Price: ${product.price.toFixed(2)}</p>

            <div className="product-rating">
              <Rating value={product.ratings} disabled={true} />
              <span className="productCardSpan">
                ({product.numOfReviews}
                {product.numOfReviews === 1 ? " Review" : " Reviews"})
              </span>
            </div>

            <div className="stock-status">
              <span className={product.stock > 0 ? `in-stock` : `out-of-stock`}>
                {product.stock > 0
                  ? `In Stock (${product.stock} available)`
                  : "Out of Stock"}
              </span>
            </div>

            {product.stock > 0 && (
              <>
                <div className="quantity-controls">
                  <span className="quantity-label">Quantity:</span>
                  <button
                    className="quantity-button"
                    onClick={decreaseQuantity}
                  >
                    -
                  </button>

                  <input
                    type="text"
                    value={quantity}
                    className="quantity-value"
                    name=""
                    id=""
                    readOnly
                  />
                  <button
                    className="quantity-button"
                    onClick={increaseQuantity}
                  >
                    +
                  </button>
                </div>

                <button
                  className="add-to-cart-btn"
                  onClick={addToCart}
                  disabled={cartLoading}
                >
                  {cartLoading ? "Adding" : "Add To Cart"}
                </button>
              </>
            )}

            <button
              type="button"
              className={`wishlist-detail-btn ${isWishlisted ? "active" : ""}`}
              onClick={handleToggleWishlist}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={isWishlisted}
              disabled={wishlistLoading}
            >
              {isWishlisted ? (
                <FavoriteIcon className="wishlist-icon" />
              ) : (
                <FavoriteBorderIcon className="wishlist-icon" />
              )}
              {isWishlisted ? "Wishlisted" : "Add to Wishlist"}
            </button>

            <form className="review-form" onSubmit={handleReviewSubmit}>
              <h3>Write A Review</h3>
              <Rating
                value={0}
                disabled={false}
                onRatingChange={handleRatingChange}
              />
              <textarea
                placeholder="Write your review here..."
                name=""
                id=""
                className="review-input"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
              ></textarea>
              <button className="submit-review-btn" disabled={reviewLoading}>
                {reviewLoading ? "Submitting Review..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>

        <div className="reviews-container">
          <h3>Customer Reviews</h3>
          {product.reviews && product.reviews.length > 0 ? (
            <div className="reviews-section">
              {product.reviews.map((review, index) => (
                <div className="review-item" key={index}>
                  <div className="review-header">
                    <Rating value={review.rating} disabled={true} />
                  </div>
                  <p className="review-comment">{review.comment}</p>
                  <p className="review-name">By: {review.name}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-reviews">
              No reviews yet. Be the first to review this product!
            </p>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}

export default ProductDetails;
