import React, { useEffect } from "react";
import "../UserStyles/Form.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { error } from "winston";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateProfile } from "../features/user/userSlice";
import { removeErrors, removeSuccess } from "../features/user/userSlice";
import { toast } from "react-toastify";
import Loader from "../components/Loader";

function UpdateProfile() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("./images/profile.png");
  const { user, error, success, message, loading } = useSelector(
    (state) => state.user,
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const profileImageUpdate = (e) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.readyState === 2) {
        setAvatarPreview(reader.result);
        setAvatar(reader.result);
      }
    };
    reader.onerror = (error) => {
      toast.error("Error reading file");
    };
    reader.readAsDataURL(e.target.files[0]);
  };
  const updateSubmit = (e) => {
    e.preventDefault();
    const myForm = new FormData();
    myForm.set("name", name);
    myForm.set("email", email);
    myForm.set("avatar", avatar);
    dispatch(updateProfile(myForm));
  };
  useEffect(() => {
    if (error) {
      toast.error(error, { position: "top-center" }, { autoClose: 3000 });
      dispatch(removeErrors());
    }
  }, [dispatch, error]);

  useEffect(() => {
    if (success) {
      toast.success(message, { position: "top-center" }, { autoClose: 3000 });
      dispatch(removeSuccess());
      navigate("/profile");
    }
  }, [dispatch, success]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setAvatarPreview(user.avatar.url || "./images/profile.png");
    }
  },[user]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <Navbar />
          <div className="container update-container">
            <div className="form-content">
              <form
                encType="multipart/form-data"
                onSubmit={updateSubmit}
                className="form"
              >
                <h2>Update Profile</h2>
                <div className="input-group avatar-group">
                  <input
                    name="avatar"
                    type="file"
                    onChange={profileImageUpdate}
                    accept="image/"
                    className="file-input"
                  />
                  <img
                    src={avatarPreview}
                    alt="User Profile"
                    className="avatar"
                  />
                </div>
                <div className="input-group">
                  <input
                    name="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <input
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button className="authBtn">Update</button>
              </form>
            </div>
          </div>
          <Footer />
        </>
      )}
    </>
  );
}

export default UpdateProfile;
