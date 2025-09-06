const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const BookingSchema = new Schema(
  {
    garageId: {
        type: Schema.Types.ObjectId,
        ref: "Garage",
    },
    
    serviceId: [
     {
        type: Schema.Types.ObjectId,
        ref: "Services",
      }
    ],

    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },

    bookingDate: {
        type: Date,
            
    },

    status: {
      type: String,
      required: [true, "error"],
      enum: ["pending", "rejected", "approved", "completed"],   
      default: "pending"       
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




module.exports = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);