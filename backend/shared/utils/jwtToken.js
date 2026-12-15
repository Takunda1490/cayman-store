export const sendToken = (user, statusCode, res) => {
  const token = user.getJWTToken();

  // options for cookies
  const expireDays = Number(process.env.EXPIRE_COOKIE) || 3;
  const options = {
    expires: new Date(Date.now() + expireDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === "PRODUCTION",
    sameSite: process.env.NODE_ENV === "PRODUCTION" ? "none" : "lax",
  };

  // Strip sensitive fields before sending the user object to the client.
  // select: false on the schema only hides password from queries, not from
  // serialization of an already-loaded document.
  const userResponse =
    typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete userResponse.password;
  delete userResponse.resetPasswordToken;
  delete userResponse.resetPasswordExpire;

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    user: userResponse,
    token,
  });
}