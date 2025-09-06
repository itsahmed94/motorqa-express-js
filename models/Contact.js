const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const ContactSchema = new Schema(
  {
    name: {
        type: String,
        required: [true, "please fill this field"],

    },

    email: {
        type: String,
        required: [true, "please fill this field"],
        unique: [true, "error"],
        trim: true,
        match: [
            /^\w+([\.-]?\w+)@\w+([\.-]?\w+)(\.\w{2,3})+$/,
            "Please add a valid email",
        ],
    },

    phone: {
        type: String,
        required: [true, "please fill this field"],

    },

    subject: {
        type: String,
        required: [true, "please fill this field"],

    },

    message: {
        type: String,
        required: [true, "please fill this field"],

    },

  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);




module.exports = mongoose.models.Contact || mongoose.model("Contact", ContactSchema);