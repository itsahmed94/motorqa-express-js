const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { getChatRooms ,deleteChatRoom} = require("../controllers/chatroom");


router.route("/").get(protect, getChatRooms);


router.route('/:id').delete(protect,deleteChatRoom)









module.exports = router;