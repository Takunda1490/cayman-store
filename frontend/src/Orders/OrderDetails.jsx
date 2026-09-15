import React from 'react'
import '../OrderStyles/OrderDetails.css'
import PageTitle from '../components/PageTitle'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'


function OrderDetails() {
  return (
    <>
      <PageTitle title="" />
      <Navbar />
      <div className="order-box">
        {/* Order Items Table */}
        <div className="table-block">
          <h2 className="table-title">Order Items</h2>
          <table className="table-main">
            <thead>
              <tr>
                <th className="head-cell">Image</th>
                <th className="head-cell">Name</th>
                <th className="head-cell">Quantity</th>
                <th className="head-cell">Price</th>
              </tr>
            </thead>
            <tbody>
              <tr className="table-row">
                <td className="table-cell">
                  <img src="" alt="" className="item-img" />
                </td>
                <td className="table-cell"></td>
                <td className="table-cell"></td>
                <td className="table-cell">$</td>
              </tr>
            </tbody>
          </table>
        </div>
        {/* Shipping Info Table */}
        <div className="table-block">
          <h2 className="table-title">Shipping Info</h2>
          <table className="table-main">
            <tbody>
              <tr className="table-row">
                <th className="table-cell">Address</th>
                <td className="table-cell"></td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Phone</th>
                <td className="table-cell"></td>
              </tr>
            </tbody>
          </table>
        </div>
        {/* Order Summary */}
        <div className="table-block">
          <h2 className="table-title">Order Summary</h2>
          <table className="table-main">
            <tbody>
              <tr className="table-row">
                <th className="table-cell">Order Status</th>
                <td className="table-cell">
                  <span className="status-tag "></span>
                </td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Payment Status</th>
                <td className="table-cell">
                  <span className="pay-tag "></span>
                </td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Paid At</th>
                <td className="table-cell"></td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Items Price</th>
                <td className="table-cell">$</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Tax Price</th>
                <td className="table-cell">$</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Shipping Charges</th>
                <td className="table-cell">$</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Total Price</th>
                <td className="table-cell">$</td>
              </tr>
            </tbody>
          </table>
        </div>{" "}
      </div>
      <Footer />
    </>
  );
}

export default OrderDetails