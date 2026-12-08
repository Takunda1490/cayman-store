import React, { useState, useEffect } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updatePassword } from "../features/user/userSlice";
import { toast } from "react-toastify";
import { removeErrors,removeSuccess } from "../features/user/userSlice";
import Loader from "../components/Loader";

function UpdatePassword() {
  const { success, loading, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const updatePasswordSubmit = (e) => {
    e.preventDefault();
    const myForm = new FormData();
    myForm.set("oldPassword", oldPassword);
    myForm.set("newPassword", newPassword);
    myForm.set("confirmPassword", confirmPassword);

    dispatch(updatePassword(myForm));
  };

  useEffect(() => {
    if (error) {
      toast.error(error.message, { position: "top-center" }, { autoClose: 3000 });
      dispatch(removeErrors());
    }
  }, [dispatch, error]);

  useEffect(() => {
    if (success) {
      toast.success('Password Updated succesfully', { position: "top-center" }, { autoClose: 3000 });
      dispatch(removeSuccess());
      navigate("/profile");
    }
  }, [dispatch, success]);

  return (
    <>
    {loading?(<Loader/>):(<>
      <Navbar />
      <PageTitle title="Update Password" />
      <div className="container update-container">
        <div className="form-content">
          <form onSubmit={updatePasswordSubmit} className="form">
            <h2>Update Password</h2>
            <div className="input-group">
              <input
                name="oldPassword"
                type="password"
                placeholder="Old Password..."
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
              />
            </div>
            <div className="input-group">
              <input
                name="newPassword"
                type="password"
                placeholder="New Password..."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="input-group">
              <input
                name="confirmPassword"
                type="password"
                placeholder="Confirm Password..."
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <button className="authBtn">Update Password</button>
          </form>
        </div>
      </div>
      <Footer />
    </>)}
    </>
  );
}

export default UpdatePassword;
