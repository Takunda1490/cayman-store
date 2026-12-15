import React, { useState, useEffect } from "react";
import "../AdminStyles/UpdateProduct.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import Loader from "../components/Loader";
import { useDispatch, useSelector } from "react-redux";
import {
  createProduct,
  removeErrors,
  removeSuccess,
  updateProduct,
} from "../features/admin/adminSlice";
import { toast } from "react-toastify";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProductDetails } from "../features/products/productSlice";
import axios from "axios";

function UpdateProduct() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState([]);
  const [oldImage, setOldImage] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);

  const { product } = useSelector((state) => state.product);
  const { success, error, loading } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { updateId } = useParams();

  useEffect(() => {
    dispatch(getProductDetails(updateId));
  }, [dispatch, updateId]);

  useEffect(() => {
    axios
      .get("/api/v1/categories")
      .then((res) => {
        if (res.data.categories && res.data.categories.length) {
          setCategories(res.data.categories.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (product) {
      setName(product.name);
      setPrice(product.price);
      setDescription(product.description);
      setCategory(
        Array.isArray(product.category)
          ? product.category
          : product.category
            ? [product.category]
            : [],
      );
      setStock(product.stock);
      setOldImage(product.image);
    }
  }, [product]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImage([]);
    setImagePreview([]);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setImagePreview((old) => [...old, reader.result]);
          setImage((old) => [...old, reader.result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const updateProductSubmit = (e) => {
    e.preventDefault();
    const myForm = new FormData();
    myForm.set("name", name);
    myForm.set("price", price);
    myForm.set("description", description);
    myForm.delete("category");
    category.forEach((c) => myForm.append("category", c));
    myForm.set("stock", stock);
    image.forEach((img) => {
      myForm.append("image", img);
    });
    dispatch(updateProduct({ id: updateId, formData: myForm }));
  };

  useEffect(() => {
    if (success) {
      toast.success(
        "Product removed successfully",
        { position: "top-center" },
        { autoClose: 3000 },
      );
      dispatch(removeSuccess());
      navigate("/admin/products");
    }
    if (error) {
      toast.error(error, { position: "top-center" }, { autoClose: 3000 });
      dispatch(removeErrors());
    }
  }, [dispatch, success, error]);

  return (
    <>
      <>
        <Navbar />
        <PageTitle to="Update Product" />
        <div className="update-product-wrapper">
          <h1 className="update-product-title">Update Product</h1>
          <form
            encType="multipart/form-data"
            onSubmit={updateProductSubmit}
            className="update-product-form"
          >
            <label htmlFor="name">Product Name</label>
            <input
              type="text"
              className="update-product-input"
              required
              id="name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <label htmlFor="price">Product Price</label>
            <input
              type="number"
              className="update-product-input"
              required
              id="price"
              name="price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <label htmlFor="description">Product Description</label>
            <textarea
              type="text"
              className="update-product-textarea"
              required
              id="description"
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
            <label htmlFor="category">Product Category</label>
            <div className="category-checkboxes">
              {categories.map((item) => (
                <label key={item} className="category-checkbox">
                  <input
                    type="checkbox"
                    value={item}
                    checked={category.includes(item)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setCategory((prev) => [...prev, item]);
                      } else {
                        setCategory((prev) => prev.filter((c) => c !== item));
                      }
                    }}
                  />
                  <span className="category-checkbox-label">{item}</span>
                </label>
              ))}
            </div>
            <div className="create-category-inline">
              <input
                type="text"
                placeholder="Or create new category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newCategory.trim()) return;
                  try {
                    await axios.post(
                      "/api/v1/categories",
                      { name: newCategory },
                      { withCredentials: true },
                    );
                    const res = await axios.get("/api/v1/categories");
                    if (res.data.categories)
                      setCategories(res.data.categories.map((c) => c.name));
                    setNewCategory("");
                  } catch (err) {
                    // ignore
                  }
                }}
              >
                Add
              </button>
            </div>
            <label htmlFor="stock">Product Stock</label>
            <input
              type="number"
              className="update-product-input"
              required
              id="stock"
              name="stock"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
            <label htmlFor="image">Product Images</label>
            <div className="update-product-file-wrapper">
              <input
                type="file"
                accept="image/"
                multiple
                className="update-product-file-input"
                name="image"
                onChange={handleImageChange}
              />
            </div>
            <div className="update-product-preview-wrapper">
              {imagePreview.map((img, index) => (
                <img
                  src={img}
                  alt="Product Preview"
                  key={index}
                  className="update-product-preview-image"
                />
              ))}
            </div>
            <div className="update-product-old-images-wrapper">
              {oldImage.map((img, index) => (
                <img
                  src={img.url}
                  alt="Old Product Preview"
                  key={index}
                  className="update-product-old-image"
                />
              ))}
            </div>
            <button className="update-product-submit-btn">
              {loading ? "Updating..." : "Update"}
            </button>
          </form>
        </div>
        <div className="admin-back">
          {" "}
          <Link to="/admin/dashboard">Back to Dashboard</Link>
        </div>
        <Footer />
      </>
    </>
  );
}

export default UpdateProduct;
