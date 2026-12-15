import React, { useEffect, useState } from "react";
import "../AdminStyles/CreateProduct.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import Loader from "../components/Loader";
import { useDispatch, useSelector } from "react-redux";
import {
  createProduct,
  removeErrors,
  removeSuccess,
} from "../features/admin/adminSlice";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import axios from "axios";

function CreateProduct() {
  const { success, loading, error } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [categories, setCategories] = useState(["mobile", "laptop", "camera", "accessories", "fashion", "shoes", "home", "books"]);
  const [stock, setStock] = useState("");
  const [image, setImage] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);

  useEffect(() => {
    axios.get("/api/v1/categories").then((res) => {
      if (res.data.categories && res.data.categories.length) {
        setCategories(res.data.categories.map((c) => c.name));
      }
    }).catch(() => {});
  }, []);
  const createProductSubmit = (e) => {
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
    dispatch(createProduct(myForm));
  };

  const createProductImage = (e) => {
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

  useEffect(() => {
    if (error) {
      toast.error(error, { position: "top-center", autoClose: 3000 });
    }
    dispatch(removeErrors());
    if (success) {
      toast.success("Product Created Successfully", {
        position: "top-center",
        autoClose: 3000,
      });

      dispatch(removeSuccess());
      setName("");
      setPrice("");
      setDescription("");
      setCategory([]);
      setStock("");
      setImage([]);
      setImagePreview([]);
    }
  }, [dispatch, error, success]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <Navbar />
          <PageTitle title="Create Product" />
          <div className="create-product-container">
            <h1 className="form-title">Create Product</h1>
            <form
              encType="multipart/form-data"
              onSubmit={createProductSubmit}
              className="product-form"
            >
              <input
                type="text"
                className="form-input"
                placeholder="Enter Product Name"
                required
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                type="number"
                className="form-input"
                placeholder="Enter Product Price"
                required
                name="price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />{" "}
              <input
                type="text"
                className="form-input"
                placeholder="Enter Product Description"
                required
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <label value="">Choose a Category</label>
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
                      toast.success("Category created");
                      setNewCategory("");
                      const res = await axios.get("/api/v1/categories");
                      if (res.data.categories)
                        setCategories(res.data.categories.map((c) => c.name));
                    } catch (err) {
                      toast.error(
                        err.response?.data?.message ||
                          "Failed to create category",
                      );
                    }
                  }}
                >
                  Add
                </button>
              </div>
              <input
                type="number"
                className="form-input"
                placeholder="Enter Product Stock"
                required
                name="stock"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
              <div className="file-input-container">
                <input
                  type="file"
                  accept="image"
                  className="form-input-file"
                  multiple
                  name="image"
                  onChange={createProductImage}
                />
              </div>
              <div className="image-preview-container">
                {imagePreview.map((image, index) => (
                  <img
                    src={image}
                    alt="Product Preview"
                    key={index}
                    className="image-preview"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                  />
                ))}
              </div>
              <button className="submit-btn">
                {loading ? "Creating Product..." : "Create"}
              </button>
            </form>
          </div>
          <div className="admin-back">
            <Link to="/admin/dashboard">Back to Dashboard</Link>
          </div>
          <Footer />
        </>
      )}
    </>
  );
}

export default CreateProduct;
