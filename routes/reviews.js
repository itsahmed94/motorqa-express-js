const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createReviews, getReviewList } = require("../controllers/reviews");


router.route('/:id').post(protect,createReviews).get(protect, getReviewList);





module.exports = router;