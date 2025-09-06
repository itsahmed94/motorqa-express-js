const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createBooking } = require("../controllers/booking");

router.route('/:id').post(protect, createBooking)





module.exports = router;