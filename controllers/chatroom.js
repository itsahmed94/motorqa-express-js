const { AsyncHandler } = require("../middlewares/async");
const ErrorResponse = require("../utils/errorResponse");
const User = require("../models/User");
const Chatroom = require("../models/Chatroom");
const Message = require("../models/Message");


//get all chatroom
exports.getChatRooms = AsyncHandler(async (req, res, next) => {
    const user = req.user;
    // console.log(user._id, 'user id')
    if (user) {
      const chats = await Chatroom.find({
        members: { $in: [user._id] },
      }).populate([
        { path: "members", select: "fullName image" },
        { path: "lastMessageBy", select: "fullName" },
      ]);
      if (chats.length > 0) {
        return res
          .status(200)
          .json({ data: chats, message: "Found successfully", success: true });
      } else {
        return res
          .status(404)
          .json({ message: "No chatroom Found", success: false });
      }
    } else {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
  });


  //delete chatRoom by id
exports.deleteChatRoom = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  let isChat = await Chatroom.findOne({ _id: req.params.id });
  if (isChat) {
    const deleteChat = await Chatroom.updateOne(
      { _id: req.params.id },
      { $set: { delete: { ...isChat.delete, [user._id]: true } } }
    );
    if (deleteChat) {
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
    }
    isChat = await Chatroom.findOne({ _id: req.params.id });
    if (Object.keys(isChat.delete).length > 1) {
      await isChat.remove();
    }
    isChat.members.map((id) => {
      socket.emit(`chatDelete/${id}`, isChat);
    });
    return res
      .status(200)
      .json({ data: isChat, message: "ChatRoom Deleted", success: true });
  } else {
    res.status(404).json({ message: "No Chatroom to Delete ", success: false });
  }
});



  exports.getChatRoomsByUser = AsyncHandler(async (user) => {
    const chats = await Chatroom.find({ members: { $in: [user._id] } }).populate([
      { path: "members", select: "fullName image" },
      { path: "lastMessageBy", select: "fullName" },
    ]);
    return chats;
  });
  
  exports.getMessagesByUser = AsyncHandler(async (id) => {
    const chatroom = id;
    const messages = await Message.find({ chatroom: chatroom }).populate({
      path: "user",
      select: "fullName image",
    });
    return messages;
  });
  
  exports.readMessage = AsyncHandler(async (data) => {
    const { chatroomId, userId } = data;
    if (!chatroomId && userId) {
      return "missing credentials";
    } else {
      const chatroom = await Chatroom.findOne({ _id: chatroomId });
      if (chatroom.readCount && Object.keys(chatroom.readCount).length > 0) {
        // chatroom.readCount[userId] = 0
        let reads = { ...chatroom.readCount };
        delete reads[userId];
        // await chatroom.save();
        let updated = await Chatroom.updateOne(
          { _id: chatroomId },
          { readCount: JSON.parse(JSON.stringify(reads)) },
          { new: true, upsert: true }
        );
        const mychat = await Chatroom.findOne({ _id: chatroomId }).populate([
          { path: "members", select: "fullName image" },
          { path: "lastMessageBy", select: "fullName" },
        ]);
        return mychat;
      }
    }
  });
  