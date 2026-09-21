import React, { useEffect } from 'react'
import '../AdminStyles/ReviewsList.css'
import Loader from '../components/Loader'
import Navbar from '../components/Navbar'
import PageTitle from '../components/PageTitle'
import Footer from '../components/Footer'
import { Link } from 'react-router-dom'
import { Delete } from '@mui/icons-material'
import productModel from '../../../backend/models/productModel'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAdminProducts, removeErrors } from '../features/admin/adminSlice'
import { toast } from 'react-toastify'

function ReviewsList() {
const {products, loading,error} = useSelector(state => state.admin)
const dispatch = useDispatch()




useEffect(()=>{
    dispatch(fetchAdminProducts())
},[dispatch])

useEffect(()=>{
      if(error){
        toast.error(error, {position:'top-center'},{autoClose:3000})
        dispatch(removeErrors())
      }
    },[dispatch,error])

    if(!products || products.length===0){
        return(
            <div className="reviews-list-container">
                <h1 className="reviews-list-title">Admin Reviews</h1>
                <p>No Products Found</p>
            </div>
        )
    }


  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <Navbar />
          <PageTitle title="All Reviews" />
          <div className="reviews-list-container">
            <h1 className="reviews-list-title">All Products</h1>
            <table className="reviews-table">
              <thead>
                <tr>
                  <th>SI No</th>
                  <th>Product Name</th>
                  <th>Product Image</th>
                  <th>Number Of Reviews</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => (
                  <tr key={product._id}>
                    <td>{index + 1}</td>
                    <td>{product.name}</td>
                    <td>
                      <img
                        src={product.image[0].url}
                        alt={product.name}
                        className="product-image"
                      />
                    </td>
                    <td>{product.numOfReviews}</td>
                    <td>
                      <button className="action-btn view-btn">
                        View Reviews
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="reviews-details">
              <h2>Reviews For Product</h2>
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
                  {
                    <tr>
                      <td></td>
                      <td></td>
                      <td></td>
                      <td></td>
                      <td>
                        <button className="action-btn delete-btn">
                          <Delete />
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
          <Footer />
        </>
      )}
    </>
  );
}

export default ReviewsList