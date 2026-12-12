import Category from "./categoryModel.js";
import handleAsyncError from "../../shared/middleware/handleAsyncError.js";
import HandleError from "../../shared/utils/handleError.js";

export const getCategories = handleAsyncError(async (req, res, next) => {
  const categories = await Category.find().sort({ name: 1 });
  res.status(200).json({ success: true, categories });
});

export const createCategory = handleAsyncError(async (req, res, next) => {
  const { name } = req.body;
  if (!name) return next(new HandleError("Category name required", 400));
  const exists = await Category.findOne({ name });
  if (exists) return next(new HandleError("Category already exists", 400));
  const category = await Category.create({ name });
  res.status(201).json({ success: true, category });
});

export const deleteCategory = handleAsyncError(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(new HandleError("Category not found", 404));
  await category.deleteOne();
  res.status(200).json({ success: true, message: "Category deleted" });
});
