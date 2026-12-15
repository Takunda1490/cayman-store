import handleAsyncError from "../../shared/middleware/handleAsyncError.js";
import User from "./userModel.js";
import HandleError from "../../shared/utils/handleError.js";
import { sendToken } from "../../shared/utils/jwtToken.js";
import { sendEmail } from "../../shared/utils/sendEmail.js";
import crypto from "crypto";
import Product from "../products/productModel.js";
import { imagekitInstance } from "../../server.js";
import { uploadCompressedImage } from "../../shared/utils/imageUpload.js";


// register user
export const registerUser = handleAsyncError(async (req, res) => {
  try {
    const { name, email, password, avatar } = req.body;
    let avatarData = { public_id: "", url: "" };
    if (avatar) {
      const uploaded = await uploadCompressedImage(avatar, {
        fileName: `avatar_${Date.now()}`,
        folder: "avatars",
        preset: "avatar",
      });
      if (uploaded) {
        avatarData = { public_id: uploaded.public_id, url: uploaded.url };
      }
    }

    const user = await User.create({
      name,
      email,
      password,
      avatar: avatarData,
    });

    sendToken(user, 201, res);
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// login
export const loginUser = handleAsyncError(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new HandleError("Email or password cannot be empty", 400));
  }
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return next(new HandleError("Invalid Email or Password", 401));
  }

  const isPasswordValid = await user.verifyPassword(password);
  if (!isPasswordValid) {
    return next(new HandleError("Invalid Email or Password", 401));
  }

  sendToken(user, 200, res);
});

// logout
export const logout = handleAsyncError(async (req, res, next) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
    httpOnly: true,
  });
  res.status(200).json({
    success: true,
    message: "Succsessfully logged out",
  });
});

// Forgot password
export const requestPasswordReset = handleAsyncError(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return next(new HandleError("User doesn't exist", 400));
  }
  let resetToken;
  try {
    resetToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });
  } catch (error) {
    return next(
      new HandleError(
        "Could not save reset token, please try again later",
        400,
      ),
    );
  }

  const resetPasswordURL = `${
    process.env.FRONTEND_URL || `${req.protocol}://${req.get("host")}`
  }/reset/${resetToken}`;
  const message = `Use the following link to reset your password: ${resetPasswordURL}.\n\nThis link will expire in 30 minutes.\n\nIf you didn't request a password reset, please ignore this message.`;
  try {
    // send email
    await sendEmail({
      email: user.email,
      subject: "Password Reset Request",
      message,
    });
    res.status(200).json({
      success: true,
      message: `Email is sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return next(
      new HandleError("Email could not be sent, please try again later", 400),
    );
  }
});

// Reset Password
export const resetPassword = handleAsyncError(async (req, res, next) => {
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(
      new HandleError("Reset Password token is invalid or has expired", 400),
    );
  }

  const { password, confirmPassword } = req.body;
  if (password !== confirmPassword) {
    return next(new HandleError("Password does not match", 400));
  }
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  sendToken(user, 200, res);
});

// get user details
export const getUserDetails = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return next(new HandleError("User not found", 404));
  }
  res.status(200).json({
    success: true,
    user,
  });
});

// Update password
export const updatePassword = handleAsyncError(async (req, res, next) => {
  const { oldPassword, newPassword, confirmPassword } = req.body;
  const user = await User.findById(req.user.id).select("+password");
  const checkPasswordMatch = await user.verifyPassword(oldPassword);
  if (!checkPasswordMatch) {
    return next(new HandleError("Old password is incorrect", 400));
  }
  if (newPassword !== confirmPassword) {
    return next(new HandleError("Passwords do not match", 400));
  }
  user.password = newPassword;
  await user.save();
  sendToken(user, 200, res);

});

// updating user profile
export const updateProfile = handleAsyncError(async (req, res, next) => {
  const { name, email,avatar } = req.body;
  const updateUserDetails = {
    name,
    email,
  }
  if(avatar){
    const existingUser = await User.findById(req.user.id)
    if(!existingUser){
      return next(new HandleError("User not found", 404));
    }

if (avatar) {
    if (existingUser.avatar && existingUser.avatar.public_id) {
      await imagekitInstance.files.delete(existingUser.avatar.public_id);
    }

    const uploaded = await uploadCompressedImage(avatar, {
      fileName: `avatar_${Date.now()}`,
      folder: "avatars",
      preset: "avatar",
    })

    if (uploaded) {
      updateUserDetails.avatar = {
        public_id: uploaded.public_id,
        url: uploaded.url,
      };
    }
  }
  }


  const user = await User.findByIdAndUpdate(req.user.id, updateUserDetails, {
    new: true,
    runValidators: true,
  })

  res.status(200).json({
    success: true,
    message: "Profile Updated Successfully",
    user,
  })
})

// Admin - getting all user info
export const getUsersList = handleAsyncError(async (req, res, next) => {

  const users = await User.find();

  res.status(200).json({
    success: true,
    users,
  });
});

// Admin - getting single user info
export const getSingleUser = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id)
  if(!user){
    return next(
      new HandleError(`User doesn't exist with this id: ${req.params.id}`, 400),
    );
  }

  res.status(200).json({
    success:true,
    user
  })
  
});

// Admin - changing user role
export const updateUserRole = handleAsyncError(async (req, res, next) => {
  const {role} = req.body
  const newUserData = {
    role 
  }

  const user = await User.findByIdAndUpdate(req.params.id,newUserData,{
    new:true,
    runValidators:true
  })

  if(!user){
    return next(new HandleError(`User doesn't exist`,400))
  }

    res.status(200).json({
      success:true,
      user
    })
  
});

// Admin - delete user profile
export const deleteUser = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id)

  if(!user){
    return next(new HandleError(`User doesn't exist`,400))
  }

if (user.avatar?.public_id) {
    try {
      await imagekitInstance.files.delete(user.avatar.public_id);
    } catch {
      // ignore image deletion errors
    }
  }

  await User.findByIdAndDelete(req.params.id);
    res.status(200).json({
      success:true,
      message:"User deleted successfully"
    })
   
});

// Get wishlist (populated products)
export const getWishlist = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate("wishlist");
  if (!user) {
    return next(new HandleError("User not found", 404));
  }
  res.status(200).json({
    success: true,
    wishlist: user.wishlist,
    wishlistIds: user.wishlist.map((item) => item._id),
  });
});

// Toggle wishlist item (add if absent, remove if present)
export const toggleWishlist = handleAsyncError(async (req, res, next) => {
  const productId = req.params.id;
  const product = await Product.findById(productId);
  if (!product) {
    return next(new HandleError("Product not found", 404));
  }
  const user = await User.findById(req.user.id);
  if (!user) {
    return next(new HandleError("User not found", 404));
  }
  const index = user.wishlist.findIndex(
    (item) => item.toString() === productId.toString(),
  );
  let added;
  if (index > -1) {
    user.wishlist.splice(index, 1);
    added = false;
  } else {
    user.wishlist.push(productId);
    added = true;
  }
  await user.save({ validateBeforeSave: false });
  const populated = await User.findById(req.user.id).populate("wishlist").select("wishlist");
  res.status(200).json({
    success: true,
    added,
    message: added ? "Added to wishlist" : "Removed from wishlist",
    wishlist: populated.wishlist,
    wishlistIds: populated.wishlist.map((item) => item._id),
  });
});