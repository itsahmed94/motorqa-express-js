const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createCarInspect, getCarInspect } = require("../controllers/carInspect");

router.route("/").post(protect,authorize('admin'), createCarInspect);

router.route('/:id').get(protect, getCarInspect)







module.exports = router;