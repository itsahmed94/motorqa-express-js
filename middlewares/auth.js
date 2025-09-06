const jwt = require("jsonwebtoken");
const { AsyncHandler } = require("../middlewares/async");
const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");

//protect route
exports.protect = AsyncHandler(async (req, res, next) => {
  let token;
  const { authorization } = req.headers;
  if (authorization && authorization.startsWith("Bearer")) {
    token = authorization.split(" ")[1];
  } else if (req.cookies.token) {
    token = req.cookies.token;
  }
  //make sure token exist
  if (!token) {
    return next(
      new ErrorResponse(`Not authorized to access this route1`, 401, true)
    );
  }
  try {
    // verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("+tokens");
    if (!req.user.tokens.includes(token))
      return next(
        new ErrorResponse(`Not authorized to access this route2`, 401, true)
      );

    req.token = token
    next();
  } catch (err) {
    console.log(err);
    return next(new ErrorResponse(`Not authorized to access this route3`, 401,true));
  }
});
//grant access to specific roles
exports.authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    next();
  };
