const { AsyncHandler } = require("../middlewares/async");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const ErrorResponse = require("../utils/errorResponse");
const sendEmail = require("../middlewares/sendEmail");
const User = require("../models/User");
const Listing = require("../models/Listing");
const visitListing = require("../models/VisitListing");
const mongoose = require("mongoose");
const moment = require("moment-timezone");
const { clearImage } = require("../utils/imageFile");
const { statuses } = require("../utils/status");
const Booking = require("../models/Booking");
const Garage = require("../models/Garage");


// user sign up
exports.userSignUp = AsyncHandler(async (req, res, next) => {
  const {
    firstName,
    lastName,
    email,
    password: plainTextPassword,
    confirmPassword,
    companyName,
    tradeLicenseNumber,
    role,
  } = req.body;

  if (!firstName || !lastName) {
    return res
      .status(400)
      .json({
        success: false,
        message: "First name and last name are required",
      });
  }
  let fullName = `${firstName.trim()} ${lastName.trim()}`;
  // Check if admin user already exists
  if (role === "admin") {
    const adminUser = await User.findOne({ role: "admin" });
    if (adminUser) {
      return res.status(400).json({
        success: false,
        message:
          "An admin user already exists. Only one admin user is allowed.",
      });
    }
  }
  const userName = await User.findOne({ $or: [{ email }, { fullName }] });
  if (userName) {
    if (userName.fullName === fullName) {
      return res.status(400).json({
        success: "false",
        message: "This username already exists, please try another one",
      });
    }
    return res.status(400).json({
      success: false,
      message:
        "This user already exists with this email, please try another one",
    });
  }
  if (typeof fullName !== "string") {
    return res
      .status(400)
      .json({ success: false, message: "Invalid username" });
  } else if (!plainTextPassword || typeof plainTextPassword !== "string") {
    return res
      .status(400)
      .json({ success: false, message: "Invalid password" });
  } else if (plainTextPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password too small. Should be atleast 8 characters",
    });
  } else if (confirmPassword !== plainTextPassword) {
    return res.status(400).json({
      success: false,
      error: "password is not match please try again",
    });
  }
  const password = await bcrypt.hash(plainTextPassword, 10);
  const confirmPass = await bcrypt.hash(confirmPassword, 10);

  const user = new User({
    fullName,
    email,
    password,
    confirmPassword: confirmPass,
    companyName,
    tradeLicenseNumber,
    role,
    active: role === "showroomUser" ? false : true,
  });

  const token = jwt.sign(
    {
      id: user._id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );
  if (user.tokens) {
    if (!user.tokens.includes(token)) user.tokens = [...user.tokens, token];
  } else {
    user.tokens = [token];
  }
  let result = await user.save();

  let data = { ...result._doc };
  delete data.password;
  delete data.confirmPassword;
  delete data.tokens;
  return res.status(201).json({
    data: data,
    message: "Registered Successfully",
    success: true,
  });
});

//user log in
exports.loginUser = AsyncHandler(async (req, res, next) => {
  const { emailOrUsername, password } = req.body;
  let user = await User.findOne({ email: emailOrUsername }).select(
    "+password +tokens"
  );

  if (!user) {
    const userByUsername = await User.findOne({
      fullName: emailOrUsername,
    }).select("+password +tokens");

    if (userByUsername) {
      user = userByUsername;
    }
  }
  // Check if showroomUser is active
  if (user.active === false) {
    return res
      .status(400)
      .json({
        success: false,
        message: "Your account is not active. Please contact the admin.",
      });
  }
  if (user.ban === true) {
    return res
      .status(400)
      .json({
        success: false,
        message: "You are banned by admin. Please contact the admin.",
      });
  }
  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid password" });
  }

  const token = jwt.sign(
    {
      id: user._id,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );
  if (user.tokens) {
    if (!user.tokens.includes(token)) user.tokens = [...user.tokens, token];
  } else {
    user.tokens = [token];
  }
  const result = await user.save();
  const data = result._doc;
  data.password = undefined;
  delete data.tokens;
  return res.status(200).json({
    success: true,
    data: data,
    token,
    message: "log-in-successfully",
  });
});

//forgot password
exports.forgotPassword = async (req, res, next) => {
  const { emailOrUsername } = req.body;
  // const isEmail = await User.findOne({ email });
  // // console.log(isEmail,email, "email is comming ");
  // if (!isEmail) {
  //   return res
  //     .status(404)
  //     .json({ success: false, message: "user with this email does not exist" });
  // }
  const user = await User.findOne({
    $or: [{ email: emailOrUsername }, { username: emailOrUsername }],
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User with this email/username does not exist",
    });
  }
  const token = jwt.sign({ _id: user._id }, process.env.JWT_RESET_PASSWORD, {
    expiresIn: "1d",
  });
  user.resetLink = token;
  await user.save();
  await sendEmail({
    email: user.email,
    subject: `Password Reset Link`, // Subject line
    html: `<p>This link is for mobile app to reset your password</p>
             <a href="${process.env.CLIENT_URL}/forget-password/${token}"><button>Click Here</button></a>
             <hr />
             <p>This link is for web app to reset your password</p>
             <a href="${process.env.CLIENT_URL_WEB}/${token}"><button>Click Here</button></a>
           `, // plain text body
  })
    .then(() => {
      return res.status(200).json({
        success: true,
        message: `Email has been sent to ${email}. Follow the instructions to activate your account`,
      });
    })
    .catch((err) => {
      console.log(err, "error in sending email");
      return res.status(400).json({
        success: false,
        message: "Invalid Email Address",
      });
    });
};

//reset password
exports.resetPassword = (req, res) => {
  const { resetLink, resetPassword } = req.body;
  if (resetLink) {
    console.log(resetLink, "here");
    jwt.verify(resetLink, process.env.JWT_RESET_PASSWORD, (err, decoded) => {
      if (err) {
        console.log(err, "here is error");
        return res.status(400).json({
          success: false,
          message: "Expired link. Try again",
        });
      } else {
        User.findOne({ resetLink }, (err, user) => {
          if (err) {
            return res.status(400).json({
              success: false,
              message: "Error processing request",
            });
          }
          if (!user) {
            return res.status(400).json({
              success: false,
              message: "Account with that link does not exist",
            });
          }
          bcrypt.genSalt(10, (err, salt) => {
            bcrypt.hash(resetPassword, salt, (err, hash) => {
              if (err) {
                return res.status(400).json({
                  success: false,
                  message: "Error processing request",
                });
              }
              user.password = hash;
              user.resetLink = "";
              user.save((err, user) => {
                if (err) {
                  return res.status(400).json({
                    success: false,
                    message: "Error processing request",
                  });
                }
                return res.status(200).json({
                  success: true,
                  message: "Password has been reset",
                });
              });
            });
          });
        });
      }
    });
  } else {
    return res.status(400).json({
      success: false,
      message: "Expired link. Try again 2",
    });
  }
};

//add bookmark
exports.addBookmark = AsyncHandler(async (req, res, next) => {
  const { listingId } = req.body;
  const user = req.user;
  if (!mongoose.Types.ObjectId.isValid(listingId.toString())) {
    return res
      .status(404)
      .json({ message: "Invalid listing id", success: false });
  }
  if (user.bookmarks.includes(listingId.toString())) {
    return res.status(400).json({ message: "Listing is already bookmarked" });
  }
  const listing = await Listing.findOne({ _id: listingId });
  if (!listing) {
    return res
      .status(404)
      .json({ message: "Listing not found", success: false });
  }
  user.bookmarks.push(listing._id);
  const result = await user.save();
  const populatedUser = await User.findOne(result._id).populate("bookmarks");
  let data = { ...populatedUser._doc };
  delete data.tokens;
  res
    .status(200)
    .json({
      data: data,
      message: "Listing bookmarked successfully",
      success: true,
    });
});

//get bookmarks by user
exports.getBookmark = AsyncHandler(async(req,res,next)=> {
  const user = req.user;
  const bookmarks = await User.findOne({
    _id: user._id
  }).populate({path: "bookmarks", select: "title"});
  res.status(200).json({ data: bookmarks, message: "Found successfully", success: true})
})

//remove bookmark
exports.removeBookmark = AsyncHandler(async(req,res,next)=> {
  const {id} = req.params;
  const user = req.user;
  const bookmark = await User.findOneAndUpdate({
    _id: user._id },
    { $pull: { bookmarks: id } },
    { new: true });
  res.status(200).json({data: bookmark, message: "Removed successfully", success: true})  
})


//logout 
exports.logOut = AsyncHandler(async(req,res,next)=> {
  try {
  const user = req.user;
  const tokenToRemove = req.token;
  user.tokens.pull(tokenToRemove);
  await user.save();
  res.status(200).json({message: "Logout successfully", success: true})
  } catch (error) {
    return next (error);
  }
  
})


///////////////////////---------------- user dashboard ------------////////////////////////////////

//user listings
exports.userListings = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const publishedCount = await Listing.countDocuments({
    userId: user._id,
    status: statuses.published.value,
  });
  const pendingApprovalCount = await Listing.countDocuments({
    userId: user._id,
    status: statuses.pendingPayment.value,
  });
  const startOfWeek = moment().utc().startOf("week").subtract(2,'day').startOf("day");
  const endOfWeek = startOfWeek.clone().add(6,'day').endOf('day')
  const startOfWeekUTC = startOfWeek.toDate();
  // console.log( startOfWeekUTC, "startOfWeekUTC");
  const endOfWeekUTC = endOfWeek.toDate();
  // console.log( endOfWeekUTC, "endOfWeekUTC");
  const visitCount = await visitListing.aggregate([
    {
      $match: {
        userId: user._id,
        date: { $gte: startOfWeekUTC, $lte: endOfWeekUTC },
      },
    },
    {
      $count: "visitCount",
    },
  ]);
  res
    .status(200)
    .json({
      data: {
        publishedCount,
        pendingApprovalCount,
        visitCount: visitCount[0] ? visitCount[0].visitCount : 0,
      },
      message: "Found successfully",
      success: true,
    });
});


//get listings by user
exports.getListingsByUser = AsyncHandler(async(req,res,next)=> {
  const user = req.user;
  const listings = await Listing.find({
    userId: user._id
  })
  res.status(200).json({ data: listings, message: "Found successfully", success: true})
})

//get listings by user
exports.getUserListings = AsyncHandler(async(req,res,next)=> {
  const user = req.user;
  const published = await Listing.find({
      userId: user._id,
      status: statuses.published.value
  })
  const pendingPayment = await Listing.find({
      userId: user._id,
      status: statuses.pendingPayment.value
  })
  const expired = await Listing.find({
      userId: user._id,
      status: statuses.expired.value
  })
  res.status(200).json({data : {published,pendingPayment,expired}, message: "Found successfully", success: true})
  
})

//update first and last name of user
exports.updateUsername = AsyncHandler(async(req,res,next)=> {
  const { firstName, lastName} = req.body;
  const user = req.user;
  if (!firstName || !lastName) {
    return res
      .status(400)
      .json({
        success: false,
        message: "First name and last name are required",
      });
  }
  let fullName = `${firstName.trim()} ${lastName.trim()}`;
  const updateUser = await User.findOneAndUpdate(
   {_id: user._id},
   { $set: {fullName }},
   { new: true} )
  res.status(200).json({ data: updateUser, "message": "Updated successfully", success: true})
})


//update password by user
exports.updatePassword = AsyncHandler(async(req,res,next)=> {
  const { password, newPassword: plainTextPassword, confirmPassword } = req.body;
  const user = req.user;
  if (!password || !plainTextPassword || !confirmPassword) {
    return res
      .status(400)
      .json({
        success: false,
        message: "All password fields are required",
      });
  }
  const isUser = await User.findOne({
    _id: user._id
  }).select("+password")
  const isValidPassword = await bcrypt.compare(password, isUser.password);
  if (!isValidPassword) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid password" });
  }
  if (confirmPassword !== plainTextPassword) {
    return res.status(400).json({
      success: false,
      error: "password is not match please try again",
    });
  }
  if (plainTextPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password too small. Should be atleast 8 characters",
    });
  }
  if (password === plainTextPassword) {
    return res.status(400).json({
      success: false,
      message: "Please try different password this is same to your old password",
    });
  }
  const hashedPassword = await bcrypt.hash(plainTextPassword, 10);
  await User.updateOne({ _id: user._id }, { password: hashedPassword });
  res.status(200).json({ success: true, message: "Password updated successfully" });
  

})

//update billing address
exports.updateBillingAddress = AsyncHandler(async(req,res,next)=>{
  const { country, address1, address2, city, state, zip, phone, companyName } = req.body;
  let user  = req.user;
  
  try {
    const company = companyName ?? null
    const data = await User.findOneAndUpdate(
      { _id: user._id },
      {
        $set: {
          country,
          address1,
          address2,
          city,
          state,
          zip,
          phone,
          companyName: company
        }
      },
      { new: true}
    );
    res.status(200).json({data: data, message: 'User updated successfully', success: true });
  } catch (error) {
    res.status(400).json({ message: 'Error updating user', error });
  }
});


//update user profile image
exports.updateProfileImage = AsyncHandler(async(req,res,next)=> {
  let image = req.file;
  let user = req.user;
  try {
    let isUser = await User.findOne({
      _id: user._id
    })
    if(isUser) {
    const data = await User.findOneAndUpdate({
        _id: isUser._id
      }, {$set: image},
      { new: true}
      )
    res.status(200).json({data: data, message: "Updated successfully", success: true})  
    }
  } catch (error) {
    if (image) clearImage(image)
    next(error)
  }
})


//get bookings by status wise 
exports.getBookingsByStatus = AsyncHandler(async(req,res,next)=> {
  const user = req.user;
  const isUser = await Garage.find({
    userId: {$in: [user._id]}
  })
  const garageIds = isUser.map(garage => garage._id);
  const pending = await Booking.find({
    garageId: {$in: garageIds},
    status: statuses.pending.value
  }).populate([{path: "serviceId"},{path: "garageId"}])
  const rejected = await Booking.find({
    garageId: {$in: garageIds},
    status: statuses.rejected.value
  }).populate([{path: "serviceId"},{path: "garageId"}])
  const approved = await Booking.find({
    garageId: {$in: garageIds},
    status: statuses.approved.value
  }).populate([{path: "serviceId"},{path: "garageId"}])
  const completed = await Booking.find({
    garageId: {$in: garageIds},
    status: statuses.completed.value
  }).populate([{path: "serviceId"},{path: "garageId"}])
  res.status(200).json({ data: {pending, rejected, approved, completed}, message: "Found successfully", success: true})
})  

//update booking status by garage user
exports.updateBookingStatus = AsyncHandler(async(req,res,next)=> {
  const {status} = req.body;
  const {id} = req.params;
  let booking = await Booking.findOne({
    _id: id
  })
  if(!booking) throw new ErrorResponse("No booking found", 404);
  const updatedBooking = await Booking.findOneAndUpdate(
    { _id: booking._id },
    { $set: {status}},
    {new: true}
  )
  res.status(200).json({data: updatedBooking, message: "Updated successfully", success: true})
})

//delete booking by garage user
exports.deleteBooking = AsyncHandler(async(req,res,next)=> {
  const {id} = req.params;
  const booking = await Booking.findOne({
    _id: id
  })
  if(!booking) throw new ErrorResponse("No booking found", 404);
  const data = await Booking.findOneAndDelete({ _id: booking._id});
  res.status(200).json({ data: data ,message: "Deleted successfully", success: true})
})