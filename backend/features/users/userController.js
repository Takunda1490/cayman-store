import handleAsyncError from "../../shared/middleware/handleAsyncError.js";
import User from "./userModel.js";
import HandleError from "../../shared/utils/handleError.js";
import { sendToken } from "../../shared/utils/jwtToken.js";
import { sendEmail } from "../../shared/utils/sendEmail.js";
import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";


// register user
export const registerUser = handleAsyncError(async (req, res, next) => {
  const { name, email, password,avatar } = req.body;
  const myCloud = await cloudinary.uploader.upload(avatar,{
    folder:'avatar',
    width:150,
    crop:'scale'

  })

  const user = await User.create({
    name,
    email,
    password,
    avatar: {
      public_id: myCloud.public_id,
      url: myCloud.secure_url,
    },
  });

  sendToken(user, 201, res);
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
    expire: new Date(Date.now()),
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

  const resetPasswordURL = `${req.protocol}://${req.get('host')}/reset/${resetToken}`;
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

if (existingUser.avatar && existingUser.avatar.public_id) {
  await cloudinary.uploader.destroy(existingUser.avatar.public_id);
}

    const myCloud = await cloudinary.uploader.upload(avatar, {
      folder: "avatar",
      width: 150,
      crop: "scale",
    })

    updateUserDetails.avatar={
      public_id:myCloud.public_id,
      url:myCloud.secure_url,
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

const imageId=user.avatar.public_id
await cloudinary.uploader.destroy(imageId)

await User.findByIdAndDelete(req.params.id);
    res.status(200).json({
      success:true,
      message:"User deleted successfully"
    })
  
});