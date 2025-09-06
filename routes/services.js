const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createService, getServiceList } = require("../controllers/service");


router.route('/:id').post(protect,createService).get(protect, getServiceList);





module.exports = router;