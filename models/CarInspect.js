const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const carInspectSchema = new Schema(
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

    car: {
    type: String,
    required: [true, "please fill this field"],

    },
    
    price: {
    type: String,
    required: [true, "please fill this field"],

    }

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




module.exports = mongoose.models.carInspect || mongoose.model("carInspect", carInspectSchema);