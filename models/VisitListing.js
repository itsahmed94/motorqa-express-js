const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const visitListingSchema = new Schema(
  {
    listingId: {
        type: Schema.Types.ObjectId,
        ref: "Listing",
    },
    
    userId: 
     {
        type: Schema.Types.ObjectId,
        ref: "User",
      },

    date: {
        type: Date,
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

visitListingSchema.index({ date: 1 });

module.exports = mongoose.models.visitListing || mongoose.model("visitListing", visitListingSchema);