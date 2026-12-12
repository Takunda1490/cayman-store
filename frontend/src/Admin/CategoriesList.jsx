import React, { useEffect, useState } from "react";
import "../AdminStyles/CategoriesList.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import Loader from "../components/Loader";
import { Link } from "react-router-dom";
import { Delete } from "@mui/icons-material";
import axios from "axios";
import { toast } from "react-toastify";

function CategoriesList() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get("/api/v1/categories");
      setCategories(data.categories || []);
    } catch (e) {
      toast.error("Failed to load categories");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await axios.post("/api/v1/categories", { name }, { withCredentials: true });
      toast.success("Category created");
      setName("");
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create category");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await axios.delete(`/api/v1/categories/${id}`, { withCredentials: true });
      toast.success("Category deleted");
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete category");
    }
  };

  return (
    <>
      <Navbar />
      <PageTitle title="Categories" />
      <div className="categories-container">
        <h1>Categories</h1>
        <form className="category-form" onSubmit={handleCreate}>
          <input
            type="text"
            placeholder="New category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create"}
          </button>
        </form>
        <ul className="category-list">
          {categories.map((c) => (
            <li key={c._id}>
              <span>{c.name}</span>
              <button
                className="delete-cat-btn"
                onClick={() => handleDelete(c._id)}
              >
                <Delete />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="admin-back">
        <Link to="/admin/dashboard">Back to Dashboard</Link>
      </div>

      <Footer />
    </>
  );
}

export default CategoriesList;
