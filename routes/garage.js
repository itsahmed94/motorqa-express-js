const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createGarage, getGarage, getGarageList, getGaragesByReviews } = require("../controllers/garage");
const { validateImage, uploadImage } = require("../middlewares/fileUpload");


router.route('/').post( validateImage, uploadImage ,protect, authorize('garageUser'),createGarage).get(protect,getGarageList );

router.route('/list').get(protect,getGaragesByReviews);

router.route('/:id').get(protect,getGarage);






module.exports = router;