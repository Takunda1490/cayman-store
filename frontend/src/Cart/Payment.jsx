import React from "react";
import "../CartStyles/Payment.css";
import PageTitle from "../components/PageTitle";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CheckoutPath from "./CheckoutPath";
import axios from "axios";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

function Payment() {
  const orderItem = JSON.parse(sessionStorage.getItem("orderItem"));
  const { user } = useSelector((state) => state.user);
  const { shippingInfo } = useSelector((state) => state.cart);
  const navigate = useNavigate();

  const completePayment = async (amount) => {
    if (isDemoMode) {
      // Simulate payment processing delay
      await new Promise((r) => setTimeout(r, 800));
      const demoOrderId = `DEMO-${Date.now()}`;
      toast.success(`Demo payment successful! Order: ${demoOrderId}`, {
        position: "top-center",
        autoClose: 3000,
      });
      sessionStorage.setItem("paynowReference", demoOrderId);
      navigate("/paymentSuccess");
      return;
    }

    try {
      const { data: orderData } = await axios.post("/api/v1/payment/process", {
        amount,
      });

      if (!orderData.success) {
        toast.error("Payment initiation failed", { position: "top-center", autoClose: 3000 });
        return;
      }

      sessionStorage.setItem("paynowReference", orderData.reference);

      if (orderData.redirectUrl) {
        window.location.href = orderData.redirectUrl;
      } else {
        toast.error("No redirect URL returned", { position: "top-center", autoClose: 3000 });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Payment failed", { position: "top-center", autoClose: 3000 });
    }
  };

  return (
    <>
      <PageTitle title="Payment Processing" />
      <Navbar />
      <div className="payment-container">
        <CheckoutPath activePath={2} />
        <Link to="/order/confirm" className="payment-go-back">
          Go Back
        </Link>
        <button
          className="payment-btn"
          onClick={() => completePayment(orderItem.total)}
        >
          Pay (${orderItem.total.toFixed(2)})
        </button>
      </div>

      <Footer />
    </>
  );
}

export default Payment;