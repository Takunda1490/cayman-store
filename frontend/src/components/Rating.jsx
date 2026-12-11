import React, { useState, useCallback } from "react";
import "../componentStyles/Rating.css";
import StarIcon from "@mui/icons-material/Star";
import StarHalfIcon from "@mui/icons-material/StarHalf";
import StarBorderIcon from "@mui/icons-material/StarBorder";

/**
 * Modern 5-star rating component.
 *
 * Props:
 *   value          - Initial/average rating (0-5), supports half increments
 *   onRatingChange - Callback when user selects a rating (interactive mode)
 *   disabled       - If true, shows read-only stars (no interaction)
 *   size           - "sm" | "md" | "lg" - controls star size
 *   showValue      - If true, displays the numeric rating next to stars
 *   className      - Additional CSS class
 */
function Rating({
  value = 0,
  onRatingChange,
  disabled = false,
  size = "md",
  showValue = false,
  className,
}) {
  const [hoverRating, setHoverRating] = useState(null);
  const [selectedRating, setSelectedRating] = useState(value);

  const displayRating = disabled ? value : hoverRating ?? selectedRating;
  const isInteractive = !disabled && typeof onRatingChange === "function";

  const sizeStyles = {
    sm: { width: 16, height: 16, fontSize: "0.875rem" },
    md: { width: 20, height: 20, fontSize: "1rem" },
    lg: { width: 28, height: 28, fontSize: "1.25rem" },
  }[size];

  const getStarFill = (starIndex) => {
    if (displayRating >= starIndex) return "full";
    if (displayRating >= starIndex - 0.5) return "half";
    return "empty";
  };

  const handleMouseEnter = useCallback(
    (rating) => {
      if (isInteractive) setHoverRating(rating);
    },
    [isInteractive]
  );

  const handleMouseLeave = useCallback(() => {
    if (isInteractive) setHoverRating(null);
  }, [isInteractive]);

  const handleClick = useCallback(
    (rating) => {
      if (isInteractive) {
        setSelectedRating(rating);
        setHoverRating(null);
        onRatingChange(rating);
      }
    },
    [isInteractive, onRatingChange]
  );

  const stars = [];
  for (let i = 1; i <= 5; i++) {
    const fill = getStarFill(i);
    const isFilled = fill === "full";
    const isHalf = fill === "half";

    stars.push(
      <button
        key={`star-${i}`}
        type="button"
        className={`rating-star rating-star-${fill} ${isInteractive ? "rating-star-interactive" : "rating-star-readonly"}`}
        aria-label={i + (isInteractive ? " star" : "")}
        aria-valuenow={i}
        aria-valuemin={1}
        aria-valuemax={5}
        aria-checked={isFilled || isHalf ? "true" : "false"}
        disabled={!isInteractive}
        onMouseEnter={() => handleMouseEnter(i)}
        onMouseLeave={handleMouseLeave}
        onClick={() => handleClick(i)}
        style={sizeStyles}
      >
        {fill === "full" ? (
          <StarIcon className="rating-star-icon rating-star-icon-filled" />
        ) : fill === "half" ? (
          <>
            <StarIcon className="rating-star-icon rating-star-icon-filled" />
            <StarHalfIcon className="rating-star-icon rating-star-icon-half" />
          </>
        ) : (
          <StarBorderIcon className="rating-star-icon rating-star-icon-empty" />
        )}
      </button>
    );
  }

  const ratingText = displayRating.toFixed(1).replace(/\.0$/, "");

  return (
    <div
      className={`rating-container ${className || ""}`}
      role="radiogroup"
      aria-label="Rating"
    >
      <div className="rating-stars">{stars}</div>
      {showValue && (
        <span className="rating-value" aria-hidden="true">
          {ratingText}
        </span>
      )}
    </div>
  );
}

export default Rating;
