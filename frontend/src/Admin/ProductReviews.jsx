import React, { useEffect } from "react";
import "../AdminStyles/ReviewsList.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import Loader from "../components/Loader";
import { useParams, useNavigate } from "react-router-dom";
import { Delete } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { deleteReview, fetchProductReviews, removeErrors, removeSuccess } from "../features/admin/adminSlice";
import { toast } from "react-toastify";

function ProductReviews() {
  const { productId } = useParams();
  const { reviews, loading, error, success, message } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchProductReviews(productId));
  }, [dispatch, productId]);

  useEffect(() => {
    if (error) {
      toast.error(error, { position: "top-center", autoClose: 3000 });
      dispatch(removeErrors());
    }
    if (success) {
      toast.success(message, { position: "top-center", autoClose: 3000 });
      dispatch(removeSuccess());
      dispatch(fetchProductReviews(productId));
    }
  }, [dispatch, error, success, message, productId]);

  const handleDelete = (reviewId) => {
    if (window.confirm("Are you sure you want to delete this review?")) {
      dispatch(deleteReview({ productId, reviewId }));
    }
  };

  if (loading) return <><Navbar /><Loader /><Footer /></>;

  return (
    <>
      <Navbar />
      <PageTitle title="Product Reviews" />
      <div className="reviews-list-container">
        <h1 className="reviews-list-title">Reviews For Product</h1>
        {reviews && reviews.length > 0 ? (
          <table className="reviews-table">
            <thead>
              <tr>
                <th>SI No</th>
                <th>Reviewer Name</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review, index) => (
                <tr key={review._id}>
                  <td>{index + 1}</td>
                  <td>{review.name}</td>
                  <td>{review.rating}</td>
                  <td>{review.comment}</td>
                  <td>
                    <button className="action-btn delete-btn" onClick={() => handleDelete(review._id)}>
                      <Delete />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No reviews yet.</p>
        )}
        <button className="action-btn view-btn" onClick={() => navigate("/admin/reviews")} style={{ marginTop: "1rem" }}>
          Back to Reviews
        </button>
      </div>
      <Footer />
    </>
  );
}

export default ProductReviews;
