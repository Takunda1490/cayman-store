import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageTitle from "../components/PageTitle";

function ContactUs() {
  return (
    <>
      <Navbar />
      <PageTitle title="Contact Us" />
      <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
        <h1>Contact Us</h1>
        <p>Email: takundagarah2@gmail.com</p>
        <p>Phone: +263771234567</p>
      </div>
      <Footer />
    </>
  );
}

export default ContactUs;
