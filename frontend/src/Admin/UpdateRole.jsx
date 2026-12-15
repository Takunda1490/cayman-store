import React from "react";
import "../AdminStyles/UpdateRole.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import Loader from "../components/Loader";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { useEffect } from "react";
import {
  getSingleUser,
  removeErrors,
  removeSuccess,
  updateUserRole,
} from "../features/admin/adminSlice";
import { toast } from "react-toastify";

function UpdateRole() {
  const { userId } = useParams();
  const { user, success, loading, error } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
  });

  useEffect(() => {
    dispatch(getSingleUser(userId));
  }, [dispatch]);

  const { name, email, role } = formData;

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(updateUserRole({ userId, role }));
  };

  useEffect(() => {
    if (success) {
      toast.success(
        "User Role Updated Successfully",
        { position: "top-center" },
        { autoClose: 3000 },
      );
      dispatch(removeSuccess());
      navigate("/admin/users");
    }
    if (error) {
      toast.error(
        error.message,
        { position: "top-center" },
        { autoClose: 3000 },
      );
      dispatch(removeErrors());
    }
  }, [dispatch, error, success]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <Navbar />
          <PageTitle to="Update User Role" />
          <div className="page-wrapper">
            <form
              className="update-user-role-container"
              onSubmit={handleSubmit}
            >
              <h1>Update User Role</h1>
              <div className="form-group">
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  value={name}
                  name="name"
                  id="name"
                  readOnly
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  value={email}
                  name="email"
                  id="email"
                  readOnly
                />
              </div>
              <div className="form-group">
                <label htmlFor="role">Role</label>
                <select
                  name="role"
                  value={role}
                  id="role"
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Role</option>
                  <option value="admin">Admin</option>
                  <option value="user">User</option>
                </select>
              </div>
              <button className="btn btn-primary">
                {loading ? "Updating User Role" : "Update Role"}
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

export default UpdateRole;
