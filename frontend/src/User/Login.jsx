import React, { useEffect, useState } from "react";
import "../UserStyles/Form.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import {
    login,
  register,
  removeErrors,
  removeSuccess,
} from "../features/user/userSlice";

function Login() {
  const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");
    const {error,loading,success,isAuthenticated,user} = useSelector(state=>state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation()
        const redirect = new URLSearchParams(location.search).get("redirect") || "/profile";


    const loginSubmit = (e)=>{
        e.preventDefault()
        dispatch(login({
            email:loginEmail,
            password:loginPassword
        }))
    }

      useEffect(() => {
        if (error) {
          toast.error(error, { position: "top-center" }, { autoClose: 3000 });
          dispatch(removeErrors());
        }
      }, [dispatch, error]);
    
useEffect(() => {
        if (isAuthenticated) {
          if (user?.role === "admin") {
            navigate("/admin/dashboard");
          } else {
            navigate(redirect);
          }
        }
      }, [isAuthenticated, user]);

      useEffect(() => {
        if (success) {
          toast.success(
            "Login Successful",
            { position: "top-center" },
            { autoClose: 3000 },
          );
          dispatch(removeSuccess());
        }
      }, [dispatch, success]);


  return (
    <div className="form-container container">
      <div className="form-content">
        <form
          action=""
          onSubmit={loginSubmit}
          encType="multipart/form-data"
          className="form"
        >
          <h2>Sign In</h2>
          <div className="input-group">
            <input
              type="email"
              value={loginEmail}
              placeholder="Email"
              name="email"
              id=""
              onChange={(e) => setLoginEmail(e.target.value)}
            />
          </div>
          <div className="input-group">
            <input
              type="password"
              placeholder="Password"
              name="password"
              id=""
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />
          </div>
          <button className="authBtn">Sign In</button>
          <p className="form-links">
            Forgot your password?<Link to="/password/forgot">Reset Here</Link>
          </p>
          <p className="form-links">
            Don't have an account?<Link to="/register">Sign Up Here</Link>
          </p>
          <p className="form-links">
            Return to Home Page<Link to="/">Back to Home</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;
