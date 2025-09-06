const { AsyncHandler } = require("../middlewares/async");
const ErrorResponse = require("../utils/errorResponse");
const mongoose = require('mongoose');
const Message = require("../models/Message");
const Chatroom = require("../models/Chatroom");
const User = require("../models/User");
const { Types } = require("mongoose");
const { clearImage } = require("../utils/imageFile");




//create message
exports.createMessage = AsyncHandler(async (req, res, next) => {
  let {
    // chatroom,
    user: otherUserID,
    message,
    lastMessageAt,
    listingId,
    title
  } = req.body;
  let fileUpload = req.file.fileUpload || [];
  let isUser = req.user._id;
  try {

    if (fileUpload && !(fileUpload instanceof Array)) fileUpload = [fileUpload]
    const otherUser = await User.findOne({ _id: otherUserID });
    let  chatRoom = await Chatroom.findOne({
      $and: [{ members: { $in: [isUser] } }, { members: { $in: [otherUserID] } }],
    });
    if (!chatRoom) {
      chatRoom = new Chatroom({
        members: [isUser, otherUserID],
        title,
        listingId
      });
      await chatRoom.save();
    }
    // console.log(chatRoom._id, "my chatroom");
    if (chatRoom) {
      if (Object.keys(chatRoom.delete).length > 0) {
        const updatedChat = await Chatroom.updateOne(
          { _id: chatRoom._id },
          { $set: { delete: {} } },
          { new: true }
        );
      }
    }
    if (!otherUser) return next(new ErrorResponse("User not Found ", 404));
  
    const messages = new Message({
      chatroom: chatRoom._id,
      user: isUser,
      message,
      fileUpload
    }); 
    if(fileUpload.length){
      
      chatRoom.lastMessage = "file: ";
    }
    else 
    { chatRoom.lastMessage = "text: ";}
    chatRoom.lastMessage += message ? message.slice(0, 10) + "..." : "";
    chatRoom.lastMessageBy = isUser;
    chatRoom.lastMessageAt = lastMessageAt;
  
    // let obj = {
    //   title: "Notification",
    //   description: `${req.user.fullName} sent you a message`,
    //   notifyBy: req.user,
    //   notifyTo: [otherUserID],
    //   create: false,
    //   socket,
    //   data: {
    //     chatroomId: chatRoom._id.toString(),
    //     type: "message",
    //   },
    // };
    // console.log(obj, "obj");
    // await createNotification(obj);
    const chatroomMemb = chatRoom.members;
    if (chatRoom["readCount"]) {
      let obj = {};
      chatroomMemb.map((id) => {
        id = id.toString();
  
        let userCount = chatRoom.readCount[id] ? chatRoom.readCount[id] : 0;
        // console.log(userCount, 'id')
        if (isUser.toString() !== id) obj[id] = 1 + userCount;
        else obj[id] = userCount;
      });
      chatRoom.readCount = obj;
    } else {
      let obj = {};
      chatroomMemb.map((id) => {
        // console.log(id.toString(), 'id')
        if (isUser.toString() !== id.toString()) obj[id.toString()] = 1;
        else obj[id.toString()] = 0;
      });
      chatRoom.readCount = obj;
    }
    await chatRoom.save();
    await messages.save();
    if (socket) {
      chatRoom = await Chatroom.findById(chatRoom._id).populate([
        { path: "members", select: "fullName image" },
        { path: "lastMessageBy", select: "fullName" },
      ]);
      let currentMessage = await Message.findOne({ _id: messages._id }).populate({
        path: "user",
        select: "fullName image",
      });
      chatroomMemb.map((uid) => {
        socket.emit(`message/${uid}`, { message: currentMessage, chatRoom });
      });
    }
    res
      .status(200)
      .json({ data: messages, message: "Message sent", success: true });
  } catch (error) {
      if (fileUpload) fileUpload.map((i) => clearImage(i))
      next(error)
  }  
  });
  

//get all messages
exports.getMessages = AsyncHandler(async (req, res, next) => {
  let user = req.user;
  const chatroom = req.params.id;
  // const isUser = await Chatroom.find({ $in: { members: user._id } });
  const messages = await Message.find({ chatroom: chatroom }).populate({
    path: "user",
    select: "fullName image",
  });
  if (messages.length)
    return res
      .status(200)
      .json({ data: messages, message: "Found successfully ", success: true });
  else
    return res
      .status(404)
      .json({ message: "Messages Not Found ", success: false });
});


//delete message by id
exports.deleteMessage = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const removeMessage = await Message.findOne({
    _id: Types.ObjectId(req.params.id),
  }).populate({ path: "chatroom" });
  // const chatId = await Chatroom.findOne({ $in: { members: user._id } });
  if (!removeMessage)
    return next(
      new ErrorResponse("Message not found by id " + req.params.id, 404)
    );
  // await removeMessage.remove();
  if (removeMessage) {
    removeMessage.delete[user._id] = true;
    await removeMessage.save();
    if (Object.keys(removeMessage.delete).length > 1) {
      if (removeMessage.fileUpload && removeMessage.fileUpload.length > 0) {
        // Delete the associated file(s) if they exist
        removeMessage.fileUpload.forEach((filename) => {
          clearImage(filename);
        });
      }
      await removeMessage.remove();
    }
    if (socket) {
      socket.emit(`msgDelete/${removeMessage.chatroom._id}`, removeMessage);
    }
    res
      .status(200)
      .json({ data: removeMessage, message: "Message Deleted", success: true });
  }
});


//delete All messages
exports.deleteAllMessage = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const isChat = await Chatroom.findOne({ _id: Types.ObjectId(req.params.id) });
  // console.log(isChat);
  if (isChat) {
    let otherId = isChat.members.find(
      (v) => v.toString() !== user._id.toString()
    );
    await Message.deleteMany({
      chatroom: req.params.id,
      delete: { [otherId]: true },
    });
    await Message.updateMany(
      { chatroom: req.params.id },
      { $set: { delete: { [user._id]: true } } }
    );
    const chat = await Message.find({
      chatroom: Types.ObjectId(req.params.id),
    });
    res.status(200).json({
      data: chat,
      message: "All Messages Deleted ",
      success: true,
    });
  } else {
    res.status(404).json({
      message: "No Chat Found To Delete the Messages ",
      success: false,
    });
  }
});
