const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createReport, getReport, getReportList } = require("../controllers/report");


router.route('/list').get(protect,getReportList)

router.route('/:id').post(protect, createReport).get(protect, getReport)





module.exports = router;