const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const UserSchema = new Schema(
  {
    fullName: {
      type: String,

    },

    email: {
      type: String,
      required: [true, "error"],
      unique: [true, "error"],
      trim: true,
      match: [
        /^\w+([\.-]?\w+)@\w+([\.-]?\w+)(\.\w{2,3})+$/,
        "Please add a valid email",
      ],
    },
    
    password: {
      type: String,
      required: [
        function () {
          return this.loginBy === "email";
        },
        "Please Enter your Password",
      ],
      trim: true,
      select: false,
    },

    companyName: {
      type: String,
    },

    tradeLicenseNumber: {
      type: String,
      trim: true,

    },

    tokens: {
      type: [
        {
          type: String,
          // select:false,
          // default:''
        },
      ],
      select: false,
      default: [],
    },

    role: {
      type: String,
      required: [true, "error"],
      enum: ["privateUser", "showroomUser", "garageUser", "admin"],
    },

    resetLink: {
      type: String,
      default: "",
    },

    bookmarks: [
      {
        type: Schema.Types.ObjectId,
        ref: "Listing",
      },
    ],

    active: { type: Boolean , description: 'true and false' },

    ban: { type: Boolean , description: 'true and false', default: false },

    country: {
      type: String,
    },

    address1: {
      type: String,
    },

    address2: {
      type: String,
    },

    city: {
      type: String,
    },

    state: {
      type: String,
    },

    zip: {
      type: String,
    },

    phone: {
      type: String,
    },

    image: {
      type: String,
      default: null,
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




module.exports = mongoose.models.User || mongoose.model("User", UserSchema);