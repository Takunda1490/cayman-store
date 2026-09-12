import React from "react";
import {
  Phone,
  Mail,
  GitHub,
  LinkedIn,
  YouTube,
  Instagram,
} from "@mui/icons-material";
import "../componentStyles/Footer.css";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Section 1 */}
        <div className="footer-section contact">
          <h3>Contact Us</h3>
          <p>
            <Phone fontSize="small" />
            Phone: +263771234567
          </p>
          <p>
            <Mail fontSize="small" />
            Email: takundagarah2@gmail.com
          </p>
        </div>

        {/* Section 2 */}
        <div className="footer-section social">
          <h3>Follow Us</h3>
          <div className="social-links">
            <a href="" target="_blank">
              <Github className="social-icon" />
            </a>
            <a href="" target="_blank">
              <LinkedIn className="social-icon" />
            </a>
            <a href="" target="_blank">
              <YouTube className="social-icon" />
            </a>
            <a href="" target="_blank">
              <Instagram className="social-icon" />
            </a>
          </div>
        </div>

        {/* Section 3 */}
        <div className="footer-section about">
          <h3>About</h3>
          <p>
            Providing great online services that priorities quality, convenience
            and reliability
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {year} TK | All Rights Reserved</p>
      </div>
    </footer>
  );
}

export default Footer;
