import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageTitle from "../components/PageTitle";
import "../pageStyles/ContactUs.css";

function ContactUs() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <>
      <Navbar />
      <PageTitle title="Contact Us" />
      <section className="contact-hero">
        <div className="contact-hero-inner">
          <span className="contact-badge">Get in Touch</span>
          <h1>Contact Us</h1>
          <p>We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
        </div>
      </section>

      <section className="contact-section">
        <div className="contact-grid">
          <div className="contact-info">
            <h3>Contact Information</h3>
            <div className="info-item">
              <span className="info-label">Email</span>
              <a href="mailto:takundagarah2@gmail.com">takundagarah2@gmail.com</a>
            </div>
            <div className="info-item">
              <span className="info-label">Phone</span>
              <a href="tel:+263771234567">+263 77 123 4567</a>
            </div>
            <div className="info-item">
              <span className="info-label">Address</span>
              <p>Harare, Zimbabwe</p>
            </div>
            <div className="info-item">
              <span className="info-label">Hours</span>
              <p>Mon–Fri, 8am–6pm</p>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <h3>Send a Message</h3>
            {sent ? (
              <p className="contact-success">Thanks! We'll get back to you soon.</p>
            ) : (
              <>
                <input
                  type="text"
                  name="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
                <textarea
                  name="message"
                  placeholder="Your message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  required
                />
                <button type="submit">Send Message</button>
              </>
            )}
          </form>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default ContactUs;
