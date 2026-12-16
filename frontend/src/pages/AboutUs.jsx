import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageTitle from "../components/PageTitle";
import "../pageStyles/AboutUs.css";

function AboutUs() {
  return (
    <>
      <Navbar />
      <PageTitle title="About Us" />
      <section className="about-hero">
        <div className="about-hero-inner">
          <span className="about-badge">Our Story</span>
          <h1>About Cayman Store</h1>
          <p>
            We're on a mission to make great products accessible to everyone —
            with honest prices, fast delivery, and a shopping experience you'll
            love.
          </p>
        </div>
      </section>

      <section className="about-section">
        <div className="about-grid">
          <div className="about-card">
            <h3>Who We Are</h3>
            <p>
              Cayman Store started as a small idea: make online shopping simple,
              trustworthy, and delightful. Today we serve thousands of happy
              customers with a curated catalog of quality products.
            </p>
          </div>
          <div className="about-card">
            <h3>Our Values</h3>
            <ul>
              <li>Customer-first service</li>
              <li>Quality over quantity</li>
              <li>Transparent pricing</li>
              <li>Fast &amp; reliable delivery</li>
            </ul>
          </div>
          <div className="about-card">
            <h3>Why Choose Us</h3>
            <p>
              From trending gadgets to everyday essentials, we bring you the
              best — backed by secure payments and a hassle-free return policy.
            </p>
          </div>
        </div>
      </section>

      <section className="about-stats">
        <div className="stat">
          <span className="stat-num">10k+</span>
          <span className="stat-label">Happy Customers</span>
        </div>
        <div className="stat">
          <span className="stat-num">500+</span>
          <span className="stat-label">Products</span>
        </div>
        <div className="stat">
          <span className="stat-num">24/7</span>
          <span className="stat-label">Support</span>
        </div>
        <div className="stat">
          <span className="stat-num">99%</span>
          <span className="stat-label">Satisfaction</span>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default AboutUs;
