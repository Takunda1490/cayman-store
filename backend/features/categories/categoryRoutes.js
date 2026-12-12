import express from "express";
import { roleBasedAccess, verifyUserAuth } from "../../shared/middleware/userAuth.js";
import { createCategory, deleteCategory, getCategories } from "./categoryController.js";

const router = express.Router();

router.route("/categories").get(getCategories).post(verifyUserAuth, roleBasedAccess("admin"), createCategory);
router.route("/categories/:id").delete(verifyUserAuth, roleBasedAccess("admin"), deleteCategory);

export default router;
