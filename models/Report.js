const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const ReportSchema = new Schema(
  {
    listingId: {
        type: Schema.Types.ObjectId,
        ref: "Listing",
    },
    
    description: {
        type: String,
        required: true
    },

    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",    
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




module.exports = mongoose.models.Report || mongoose.model("Report", ReportSchema);