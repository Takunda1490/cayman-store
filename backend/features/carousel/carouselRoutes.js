import express from "express";
import { roleBasedAccess, verifyUserAuth } from "../../shared/middleware/userAuth.js";
import {
  createCarouselSlide,
  deleteCarouselSlide,
  getAdminCarouselSlides,
  getCarouselSlides,
  updateCarouselSlide,
} from "./carouselController.js";

const router = express.Router();

// Public
router.route("/carousel").get(getCarouselSlides);

// Admin
router
  .route("/admin/carousel")
  .get(verifyUserAuth, roleBasedAccess("admin"), getAdminCarouselSlides)
  .post(verifyUserAuth, roleBasedAccess("admin"), createCarouselSlide);

router
  .route("/admin/carousel/:id")
  .put(verifyUserAuth, roleBasedAccess("admin"), updateCarouselSlide)
  .delete(verifyUserAuth, roleBasedAccess("admin"), deleteCarouselSlide);

export default router;
