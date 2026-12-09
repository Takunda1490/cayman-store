import React, { useState, useEffect } from "react";
import "../UserStyles/Form.css";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, Link } from "react-router-dom";
import { resetPassword, updatePassword } from "../features/user/userSlice";
import { toast } from "react-toastify";
import { removeErrors, removeSuccess } from "../features/user/userSlice";
import Loader from "../components/Loader";

function ResetPassword() {
  const { success, loading, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { token } = useParams();

  const resetPasswordSubmit = (e) => {
    e.preventDefault();
    const data = {
      password,
      confirmPassword,
    };
    dispatch(resetPassword({token,userData:data}))
  };

  useEffect(() => {
      if (error) {
        toast.error(error.message, { position: "top-center" }, { autoClose: 3000 });
        dispatch(removeErrors());
      }
    }, [dispatch, error]);
  
    useEffect(() => {
      if (success) {
        toast.success('Password Reset Succesfully', { position: "top-center" }, { autoClose: 3000 });
        dispatch(removeSuccess());
        navigate("/login");
      }
    }, [dispatch, success]);

  return (
    <>
      <PageTitle title="Reset Password" />
      <div className="container form-container">
        <div className="form-content">
          <form onSubmit={resetPasswordSubmit} className="form">
            <h2>Reset Password</h2>

            <div className="input-group">
              <input
                name="password"
                type="password"
                placeholder="Enter Your New Password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            <button className="authBtn">Reset Password</button>
          </form>
      <p className="form-links"><Link to="/">Back to Home</Link></p>
        </div>
      </div>
    </>
  );
}

export default ResetPassword;
