import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageTitle from "../components/PageTitle";

function AboutUs() {
  return (
    <>
      <Navbar />
      <PageTitle title="About Us" />
      <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
        <h1>About Us</h1>
        <p>Welcome to our store. We provide quality products at great prices.</p>
      </div>
      <Footer />
    </>
  );
}

export default AboutUs;
