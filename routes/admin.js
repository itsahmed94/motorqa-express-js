const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { getUnActiveShowroomUser, updateUnActiveShowRoomUser, getUsers, updateUnActiveGarage, getTestimonials, getGarageUsers, banUser, getReports, getPendingListings, updateListingStatus, adminView } = require("../controllers/admin");
const { getListings } = require("../controllers/listing");


router.route('/').get(protect, authorize('admin'), getUnActiveShowroomUser)

router.route('/:id').put(protect, authorize('admin'), updateUnActiveShowRoomUser)

router.route('/garage/:id').put(protect,authorize('admin'), updateUnActiveGarage )

router.route('/users').get(protect, authorize('admin'), getUsers)

router.route('/testimonials').get(protect, authorize('admin'), getTestimonials)

router.route('/garageUsers').get(protect, authorize('admin'), getGarageUsers)

router.route('/ban/:id').put(protect, authorize('admin'), banUser)

router.route('/report/list').get(protect, authorize('admin'), getReports)

router.route('/listing/pending').get(protect, authorize('admin'), getPendingListings)

router.route('/listing/:id').put(protect, authorize('admin'), updateListingStatus)

router.route('/view').get(protect, authorize('admin'), adminView)

router.route('/listings').get(protect, authorize('admin'), getListings)




module.exports = router;