const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const MessageSchema = new Schema(
  {
    chatroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chatroom",
      default: null,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: "User is required!",
      ref: "User",
    },

    message: {
      type: String,
      default: null,
    },
    delete: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    fileUpload: [
      {
        type: String,
        default: null,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.models.Message || mongoose.model("Message", MessageSchema);
