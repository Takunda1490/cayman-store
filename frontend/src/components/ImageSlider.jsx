import React, { useState, useEffect, useRef, useCallback } from "react";
import "../componentStyles/ImageSlider.css";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import { Link } from "react-router-dom";
import axios from "axios";

// Fallback used only if the carousel API is unreachable / empty
const FALLBACK_SLIDES = [
  {
    id: "fallback-1",
    image: "/images/banners%20and%20logos/banner1.jpg",
    title: "Summer Collection",
    subtitle: "Up to 40% off on selected styles",
    link: "/products",
    buttonText: "Shop now",
  },
  {
    id: "fallback-2",
    image: "/images/banners%20and%20logos/banner2.jpg",
    title: "Tech Gadgets",
    subtitle: "Latest electronics and accessories",
    link: "/products",
    buttonText: "Shop now",
  },
  {
    id: "fallback-3",
    image: "/images/banners%20and%20logos/banner3.jpg",
    title: "Home Essentials",
    subtitle: "Everything for a modern living space",
    link: "/products",
    buttonText: "Shop now",
  },
];

function ImageSlider() {
  const [slides, setSlides] = useState(FALLBACK_SLIDES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const fetchSlides = async () => {
      try {
        const { data } = await axios.get("/api/v1/carousel");
        const fetched = (data.slides || [])
          .filter((s) => s.imageUrl)
          .map((s) => ({
            id: s._id || s.imageUrl,
            image: s.imageUrl,
            title: s.title || "",
            subtitle: s.subtitle || "",
            link: s.link || "/products",
            buttonText: s.buttonText || "Shop now",
          }));
        if (!cancelled && fetched.length) setSlides(fetched);
      } catch {
        // keep fallback slides
      }
    };
    fetchSlides();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (currentIndex >= slides.length) setCurrentIndex(0);
  }, [slides, currentIndex]);

  const total = slides.length;

  const goTo = useCallback((index) => {
    setCurrentIndex(((index % total) + total) % total);
  }, [total]);

  const next = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo]);
  const prev = useCallback(() => goTo(currentIndex - 1), [currentIndex, goTo]);

  // Auto-advance timer
  useEffect(() => {
    if (isPaused || !containerRef.current) return;
    timerRef.current = setInterval(() => next(), 5000);
    return () => clearInterval(timerRef.current);
  }, [next, isPaused]);

  // Pause on hover
  useEffect(() => {
    const el = containerRef.current;
    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);
    el.addEventListener("mouseenter", handleMouseEnter);
    el.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      el.removeEventListener("mouseenter", handleMouseEnter);
      el.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [next, prev]);

  const handleMouseEnter = () => setIsPaused(true);
  const handleMouseLeave = () => setIsPaused(false);

  return (
    <section
      className="image-slider"
      ref={containerRef}
      aria-label="Banner carousel"
      role="region"
      aria-roledescription="carousel"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="slider-wrapper">
        <div
          className="slider-track"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {slides.map((slide) => (
            <div key={slide.id} className="slider-item">
              <img
                src={slide.image}
                alt={slide.title}
                className="slider-image"
                loading="lazy"
              />
              <div className="slider-overlay" />
              <div className="slider-content">
                <h2 className="slider-title">{slide.title}</h2>
                <p className="slider-subtitle">{slide.subtitle}</p>
                <Link
                  to={slide.link}
                  className="slider-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  {slide.buttonText || "Shop now"} <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation arrows */}
        <button
          className="slider-arrow slider-arrow-prev"
          onClick={(e) => { e.stopPropagation(); prev(); }}
          aria-label="Previous slide"
        >
          <ChevronLeft />
        </button>
        <button
          className="slider-arrow slider-arrow-next"
          onClick={(e) => { e.stopPropagation(); next(); }}
          aria-label="Next slide"
        >
          <ChevronRight />
        </button>
      </div>

      {/* Dots - outside the transforming track */}
      <div className="slider-dots" aria-label="Slide navigation">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`slider-dot ${index === currentIndex ? "active" : ""}`}
            onClick={(e) => { e.stopPropagation(); goTo(index); }}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === currentIndex ? "true" : undefined}
          />
        ))}
      </div>

      {/* Pause indicator for reduced motion / paused state is handled visually */}
    </section>
  );
}

export default ImageSlider;
