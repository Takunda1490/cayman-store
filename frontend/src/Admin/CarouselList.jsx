import React, { useEffect, useState } from "react";
import "../AdminStyles/CarouselList.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { Delete, Edit } from "@mui/icons-material";
import axios from "axios";
import { toast } from "react-toastify";
import { compressImageFile, IMAGE_PRESETS } from "../utils/imageCompression";

const emptyForm = {
  title: "",
  subtitle: "",
  imageUrl: "",
  link: "/products",
  buttonText: "Shop now",
  sortOrder: 0,
  isActive: true,
};

function CarouselList() {
  const [slides, setSlides] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null); // base64 data URL
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const fetchSlides = async () => {
    try {
      const { data } = await axios.get("/api/v1/admin/carousel", {
        withCredentials: true,
      });
      setSlides(data.slides || []);
    } catch (e) {
      toast.error("Failed to load carousel slides");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file, IMAGE_PRESETS.carousel);
    setImageFile(compressed);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setImageFile(null);
    setEditingId(null);
  };

  const handleEdit = (slide) => {
    setEditingId(slide._id);
    setImageFile(null);
    setForm({
      title: slide.title || "",
      subtitle: slide.subtitle || "",
      imageUrl: slide.imageUrl || "",
      link: slide.link || "/products",
      buttonText: slide.buttonText || "Shop now",
      sortOrder: slide.sortOrder ?? 0,
      isActive: slide.isActive !== false,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Slide title is required");
      return;
    }
    if (!form.imageUrl.trim() && !imageFile) {
      toast.error("Provide an image URL or upload an image file");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        sortOrder: Number(form.sortOrder) || 0,
        ...(imageFile ? { imageFile } : {}),
      };
      if (editingId) {
        await axios.put(`/api/v1/admin/carousel/${editingId}`, payload, {
          withCredentials: true,
        });
        toast.success("Slide updated");
      } else {
        await axios.post("/api/v1/admin/carousel", payload, {
          withCredentials: true,
        });
        toast.success("Slide created");
      }
      resetForm();
      fetchSlides();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save slide");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this slide?")) return;
    try {
      await axios.delete(`/api/v1/admin/carousel/${id}`, {
        withCredentials: true,
      });
      toast.success("Slide deleted");
      if (editingId === id) resetForm();
      fetchSlides();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete slide");
    }
  };

  const previewImage = imageFile || form.imageUrl;

  return (
    <>
      <Navbar />
      <PageTitle title="Carousel Manager" />
      <div className="carousel-container">
        <h1>Carousel Manager</h1>
        <p className="carousel-hint">
          These slides appear on the homepage carousel. Changes go live
          immediately.
        </p>

        <form className="carousel-form" onSubmit={handleSubmit}>
          <div className="carousel-form-grid">
            <label>
              Title *
              <input
                type="text"
                name="title"
                placeholder="e.g. Summer Collection"
                value={form.title}
                onChange={handleChange}
              />
            </label>
            <label>
              Subtitle
              <input
                type="text"
                name="subtitle"
                placeholder="e.g. Up to 40% off selected styles"
                value={form.subtitle}
                onChange={handleChange}
              />
            </label>
            <label>
              Image URL
              <input
                type="text"
                name="imageUrl"
                placeholder="https://... or /images/banners/banner1.jpg"
                value={form.imageUrl}
                onChange={handleChange}
              />
            </label>
            <label>
              Or upload image
              <input type="file" accept="image/*" onChange={handleFileChange} />
            </label>
            <label>
              Link URL
              <input
                type="text"
                name="link"
                placeholder="/products"
                value={form.link}
                onChange={handleChange}
              />
            </label>
            <label>
              Button text
              <input
                type="text"
                name="buttonText"
                placeholder="Shop now"
                value={form.buttonText}
                onChange={handleChange}
              />
            </label>
            <label>
              Sort order
              <input
                type="number"
                name="sortOrder"
                value={form.sortOrder}
                onChange={handleChange}
              />
            </label>
            <label className="carousel-check">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
              />
              Active (visible on homepage)
            </label>
          </div>

          {previewImage && (
            <img
              src={previewImage}
              alt="Slide preview"
              className="carousel-preview"
            />
          )}

          <div className="carousel-form-actions">
            <button type="submit" disabled={loading}>
              {loading ? "Saving..." : editingId ? "Update Slide" : "Add Slide"}
            </button>
            {editingId && (
              <button
                type="button"
                className="carousel-cancel"
                onClick={resetForm}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>

        {fetching ? (
          <p>Loading slides...</p>
        ) : slides.length === 0 ? (
          <p>No slides yet. Add your first slide above.</p>
        ) : (
          <ul className="carousel-list">
            {slides.map((slide) => (
              <li key={slide._id} className="carousel-item">
                <img src={slide.imageUrl} alt={slide.title} />
                <div className="carousel-item-info">
                  <strong>{slide.title}</strong>
                  {slide.subtitle && <span>{slide.subtitle}</span>}
                  <span className="carousel-item-meta">
                    Order: {slide.sortOrder} · Link: {slide.link} ·{" "}
                    {slide.buttonText}
                    <span
                      className={`carousel-badge ${slide.isActive ? "on" : "off"}`}
                    >
                      {slide.isActive ? "Active" : "Hidden"}
                    </span>
                  </span>
                </div>
                <div className="carousel-item-actions">
                  <button
                    type="button"
                    className="edit-slide-btn"
                    onClick={() => handleEdit(slide)}
                    aria-label="Edit slide"
                  >
                    <Edit />
                  </button>
                  <button
                    type="button"
                    className="delete-slide-btn"
                    onClick={() => handleDelete(slide._id)}
                    aria-label="Delete slide"
                  >
                    <Delete />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="admin-back">
          <Link to="/admin/dashboard">Back to Dashboard</Link>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default CarouselList;
