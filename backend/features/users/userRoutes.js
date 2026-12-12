import express from 'express';
import { deleteUser, getSingleUser, getUserDetails, getUsersList, getWishlist, loginUser, logout, registerUser, requestPasswordReset, resetPassword, toggleWishlist, updatePassword, updateProfile, updateUserRole } from './userController.js';
import { roleBasedAccess, verifyUserAuth } from "../../shared/middleware/userAuth.js";

const router = express.Router()

router.route("/register").post(registerUser)
router.route("/login").post(loginUser);
router.route("/logout").post(logout);
router.route("/password/forgot").post(requestPasswordReset);
router.route("/reset/:token").post(resetPassword);
router.route("/profile").get(verifyUserAuth,getUserDetails);
router.route("/password/update").put(verifyUserAuth, updatePassword);
router.route("/profile/update").put(verifyUserAuth, updateProfile);
router.route("/wishlist").get(verifyUserAuth, getWishlist);
router.route("/wishlist/:id").post(verifyUserAuth, toggleWishlist);
router.route("/admin/users").get(verifyUserAuth,roleBasedAccess("admin") ,getUsersList);
router
  .route("/admin/user/:id")
  .get(verifyUserAuth, roleBasedAccess("admin"), getSingleUser)
  .put(verifyUserAuth, roleBasedAccess("admin"), updateUserRole)
  .delete(verifyUserAuth, roleBasedAccess("admin"), deleteUser);

export default router