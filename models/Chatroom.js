const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const ChatroomSchema = new Schema(
    {
        members: {
        type: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
          },
        ],
        default: []
        },

        readCount: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
        },

        lastMessage: {
        type: String,
        default: null,
        },

        title: {
          type: String,
          default: null,
          },

        lastMessageBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
        },

        listingId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Listing',
          default: null
        },
  
        lastMessageAt: {
        type: Date,
        default: Date.now,
        },

        delete: {
          type: mongoose.Schema.Types.Mixed,
          default: {},
        },

  },
  { timestamps: true }
);

ChatroomSchema.pre("remove", async function (next) {
  await mongoose.models.Message.deleteMany({ chatroom: this._id});
  // console.log("pre delete", this._id);
  
  next();
});

module.exports = mongoose.models.Chatroom || mongoose.model("Chatroom", ChatroomSchema);