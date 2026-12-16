import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "../componentStyles/Navbar.css";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import "../pageStyles/Search.css";
import logo from "../../logo.jpg";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/user/userSlice";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.user);

  const handleLogout = () => {
    dispatch(logout());
    closeUserDropdown();
    closeMenu();
  };
  const { cartItems } = useSelector((state) => state.cart);
  const wishlistItems = useSelector((state) => state.wishlist?.wishlistItems || []);

  const toggleSearch = () => setIsSearchOpen(!isSearchOpen);

  const openMenu = () => {
    setIsMenuOpen(true);
    setIsUserDropdownOpen(false);
  };

  const closeMenu = () => setIsMenuOpen(false);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => {
      if (!prev) setIsUserDropdownOpen(false);
      return !prev;
    });
  };

  const toggleUserDropdown = (e) => {
    if (e) e.stopPropagation();
    setIsUserDropdownOpen((prev) => {
      if (!prev) setIsMenuOpen(false);
      return !prev;
    });
  };

  const closeUserDropdown = () => setIsUserDropdownOpen(false);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      const nav = document.querySelector(".navbar");
      if (nav && !nav.contains(e.target)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate(`/products`);
    }
    setSearchQuery("");
    setIsSearchOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const authLinks = isAuthenticated ? (
    <>
      <div
        className="nav-user"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleUserDropdown(e);
          }
        }}
        onClick={toggleUserDropdown}
      >
        <PersonIcon className="icon" />
        <span className="nav-user-name">{user?.name || "Account"}</span>
        <ChevronLeftIcon className="icon chevron" />
      </div>
      <div className="nav-dropdown" data-open={isUserDropdownOpen}>
        <Link
          to="/profile"
          className="dropdown-item"
          onClick={closeUserDropdown}
        >
          <PersonIcon className="icon icon-sm" /> My Profile
        </Link>
        <Link
          to="/orders/user"
          className="dropdown-item"
          onClick={closeUserDropdown}
        >
          <ShoppingCartIcon className="icon icon-sm" /> My Orders
        </Link>
        <Link to="/cart" className="dropdown-item" onClick={closeUserDropdown}>
          <ShoppingCartIcon className="icon icon-sm" /> Cart
        </Link>
        <Link
          to="/wishlist"
          className="dropdown-item"
          onClick={closeUserDropdown}
        >
          <FavoriteBorderIcon className="icon icon-sm" /> Wishlist
        </Link>
        <button
          className="dropdown-item dropdown-logout"
          onClick={handleLogout}
        >
          <LogoutIcon className="icon icon-sm" /> Sign out
        </button>
      </div>
    </>
  ) : (
    <Link to="/register" className="nav-register">
      <PersonAddIcon className="icon" /> Join
    </Link>
  );

  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="navbar-container">
        <div className="navbar-logo">
          <Link
            to="/"
            onClick={closeMenu}
            className="logo-link"
            aria-label="Cayman Store home"
          >
            <img src={logo} alt="Cayman Store logo" className="logo-img" />
            <span className="logo-text">Cayman Store</span>
          </Link>
        </div>

        <div
          className={`navbar-links ${isMenuOpen ? "active" : ""}`}
          onClick={closeMenu}
        >
          <ul>
            <li>
              <Link
                to="/"
                onClick={closeMenu}
                className={isActive("/") ? "nav-link active" : "nav-link"}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/products"
                onClick={closeMenu}
                className={
                  isActive("/products") ||
                  location.pathname.startsWith("/products/")
                    ? "nav-link active"
                    : "nav-link"
                }
              >
                Products
              </Link>
            </li>
            <li>
              <Link
                to="/about-us"
                onClick={closeMenu}
                className={isActive("/about-us") ? "nav-link active" : "nav-link"}
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                to="/contact-us"
                onClick={closeMenu}
                className={isActive("/contact-us") ? "nav-link active" : "nav-link"}
              >
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

          <div className="navbar-icons">
            <div className="cart-container">
            <Link to="/wishlist" className="cart-link" aria-label="Wishlist">
              <FavoriteBorderIcon className="icon" />
              <span className="cart-badge">{wishlistItems.length}</span>
            </Link>
          </div>
            <div className="cart-container">
            <Link to="/cart" className="cart-link" aria-label="Cart">
              <ShoppingCartIcon className="icon" />
              <span className="cart-badge">{cartItems.length}</span>
            </Link>
          </div>

          {authLinks}

          <div
            className="navbar-hamburger"
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <CloseIcon className="icon" /> : <MenuIcon className="icon" />}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

