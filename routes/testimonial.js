const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createTestimonial, getTestimonialList } = require("../controllers/testimonial");
const { validateImage, uploadImage } = require("../middlewares/fileUpload");


router.route("/").post(validateImage, uploadImage,protect,authorize('admin'), createTestimonial).get(protect,getTestimonialList);









module.exports = router;