import React, { useState } from "react";
import {
  Phone,
  Mail,
  LocationOn,
  GitHub,
  LinkedIn,
  YouTube,
  Instagram,
  ArrowForward,
} from "@mui/icons-material";
import "../componentStyles/Footer.css";

function Footer() {
  const year = new Date().getFullYear();
  const [newsletter, setNewsletter] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletter.trim()) return;
    setSubscribed(true);
    setTimeout(() => setSubscribed(false), 4000);
  };

  const quickLinks = [
    { label: "Home", to: "/" },
    { label: "Products", to: "/products" },
    { label: "About Us", to: "/about-us" },
    { label: "Contact Us", to: "/contact-us" },
    { label: "My Account", to: "/profile" },
    { label: "My Orders", to: "/orders/user" },
  ];

  return (
    <footer className="footer" aria-label="Footer">
      <div className="footer-top">
        <div className="container">
          <div className="footer-grid">
            {/* Brand */}
            <div className="footer-section brand">
              <div className="footer-logo">Cayman Store</div>
              <p className="footer-tagline">
                Premium products delivered to your doorstep with quality,{" "}
                convenience and reliability.
              </p>
              <div className="footer-social">
                <span className="social-label">Follow us</span>
                <div className="social-links">
                  <a href="https://github.com/Takunda1490" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                    <GitHub className="social-icon" />
                  </a>
                  <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                    <LinkedIn className="social-icon" />
                  </a>
                  <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                    <YouTube className="social-icon" />
                  </a>
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <Instagram className="social-icon" />
                  </a>
                </div>
              </div>
            </div>

            {/* Quick links */}
            <div className="footer-section links">
              <h3 className="footer-heading">Quick Links</h3>
              <ul className="footer-list">
                {quickLinks.map((link) => (
                  <li key={link.to}>
                    <a href={link.to} className="footer-link">
                      {link.label}
                      <ArrowForward className="footer-arrow" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="footer-section contact">
              <h3 className="footer-heading">Contact Us</h3>
              <ul className="footer-contact-list">
                <li className="contact-item">
                  <LocationOn className="contact-icon" />
                  <span>124 Commerce Street, Harare, Zimbabwe</span>
                </li>
                <li className="contact-item">
                  <Phone className="contact-icon" />
                  <span>+263 77 123 4567</span>
                </li>
                <li className="contact-item">
                  <Mail className="contact-icon" />
                  <span>support@shopeasy.example</span>
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div className="footer-section newsletter">
              <h3 className="footer-heading">Newsletter</h3>
              <p className="newsletter-text">
                Subscribe to get special offers, free giveaways and new product
                launches.
              </p>
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  className="newsletter-input"
                  placeholder="Enter your email"
                  value={newsletter}
                  onChange={(e) => setNewsletter(e.target.value)}
                  disabled={subscribed}
                  aria-label="Email address"
                />
                <button
                  type="submit"
                  className="newsletter-btn"
                  disabled={subscribed}
                  aria-label="Subscribe"
                >
                  {subscribed ? "Thanks!" : <ArrowForward className="newsletter-arrow" />}
                </button>
              </form>
              {subscribed && (
                <p className="newsletter-success">You&rsquo;re subscribed!</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-content">
            <p className="footer-copyright">
              &copy; {year} Cayman Store. All Rights Reserved.
            </p>
            <div className="footer-legal">
              <a href="/about-us">About</a>
              <a href="/contact-us">Contact</a>
              <span className="divider">·</span>
              <a href="/">Privacy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
