const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const ServicesSchema = new Schema(
  {
    garageId: {
        type: Schema.Types.ObjectId,
        ref: "Garage",
    },
    
    serviceName: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        default: 0,
        
    },

    item: {
        type: Number,
        default: 0,
        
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




module.exports = mongoose.models.Services || mongoose.model("Services", ServicesSchema);