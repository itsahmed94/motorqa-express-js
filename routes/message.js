const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/auth");
const { createMessage, getMessages, deleteMessage , deleteAllMessage} = require("../controllers/message");
const {validateImagesByName, uploadImagesByName } = require("../middlewares/fileUpload");

router.route("/").post(validateImagesByName ([ 
    { name: 'fileUpload', multi: true},
]),uploadImagesByName ,protect, createMessage);

router.route("/:id").get(protect, getMessages);

router.route('/:id').delete(protect,deleteMessage)

router.route('/chat/:id').delete(protect,deleteAllMessage)







module.exports = router;