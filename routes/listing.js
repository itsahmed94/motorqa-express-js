const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createList, getListing, deleteListing, getCars, getCarsByBrand, getCarsByYear, getCarsByPrice, getListings, getUsedCars, getNewCars, getCarsByFeatures, createVisitListing } = require("../controllers/listing");
const { addBookmark } = require("../controllers/user");
const { getCarInspect } = require("../controllers/carInspect");
const { uploadImagesByName, validateImagesByName } = require("../middlewares/fileUpload");

router.route("/").post( validateImagesByName([ 
    { name: 'coverImage' },
    { name: 'interiorImages', multi: true},
    { name: 'exteriorImages', multi: true},
    { name: 'view360'}
])  , uploadImagesByName, protect, createList).get(protect, getListings);


router.route("/bookmark").post(protect, addBookmark);

router.route("/car").get(protect, getCars);

router.route("/car/brand").get(protect, getCarsByBrand);

router.route("/car/year").get(protect, getCarsByYear);

router.route("/car/price").get(protect, getCarsByPrice);

router.route("/Car/used").get(protect, getUsedCars)

router.route("/car/new").get(protect, getNewCars)

router.route("/car/features").get(protect, getCarsByFeatures)

router.route("/:id").get(protect, getListing).delete(protect, deleteListing).post(protect, createVisitListing) ; 











module.exports = router;