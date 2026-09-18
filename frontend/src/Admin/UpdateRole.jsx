import React from "react";
import "../AdminStyles/UpdateRole.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import Loader from "../components/Loader";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { useEffect } from "react";
import { getSingleUser } from "../features/admin/adminSlice";

function UpdateRole() {
  const { userId } = useParams();
  const { user, success, loading, error } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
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

  

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <Navbar />
          <PageTitle to="Update User Role" />
          <div className="page-wrapper">
            <div className="update-user-role-container">
              <h1>Update User Role</h1>
              <form className="update-user-role-container">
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
                  <select name="role" value={role} id="role" required>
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
          </div>
          <Footer />
        </>
      )}
    </>
  );
}

export default UpdateRole;
