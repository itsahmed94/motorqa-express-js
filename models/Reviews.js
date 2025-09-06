const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const ReviewsSchema = new Schema(
  {
    garageId: {
        type: Schema.Types.ObjectId,
        ref: "Garage",
    },

    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },

    bookingId: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
    },
    
    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    score: {
        type: Number,
        default: 0,
        min: 1,
        max: 5
    },

    recommend: {
        type: Boolean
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




module.exports = mongoose.models.Reviews || mongoose.model("Reviews", ReviewsSchema);