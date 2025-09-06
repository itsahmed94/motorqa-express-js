const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createContact } = require("../controllers/contact");

router.route("/").post(protect, createContact);










module.exports = router;