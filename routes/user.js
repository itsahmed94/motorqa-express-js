const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { userSignUp, loginUser, forgotPassword , resetPassword, userListings, getListingsByUser, updateUsername, updatePassword, updateBillingAddress, updateProfileImage, getUserListings, getBookingsByStatus, updateBookingStatus, deleteBooking, getBookmark, removeBookmark, logOut } = require("../controllers/user");
const { validateImagesByName, uploadImagesByName } = require("../middlewares/fileUpload");
const { deleteListing, boostListing } = require("../controllers/listing");

router.route("/signup").post(userSignUp);

router.route("/login").post(loginUser);

router.route("/forgot-password").put(forgotPassword)

router.route("/reset-password").put(resetPassword)

router.route("/listings").get(protect, userListings)

router.route("/listing/list").get(protect, getUserListings)

router.route("/listing/:id").delete(protect, deleteListing)

router.route("/listing/boost/:id").put(protect, boostListing)

router.route("/name").put(protect, updateUsername)

router.route("/password").put(protect, updatePassword)

router.route("/address/detail").put(protect, updateBillingAddress)

router.route("/profile/image").put(validateImagesByName([{name: 'image'}]), uploadImagesByName ,protect, updateProfileImage)

router.route("/bookings").get(protect, getBookingsByStatus)

router.route("/booking/status/:id").put(protect, authorize('garageUser'), updateBookingStatus)

router.route("/booking/:id").delete(protect, authorize('garageUser'), deleteBooking)

router.route("/bookmarks").get(protect, getBookmark)

router.route("/bookmark/:id").put(protect, removeBookmark)

router.route("/logout").post(protect, logOut)







module.exports = router;