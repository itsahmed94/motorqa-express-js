const mongoose = require("mongoose");
const Schema = mongoose.Schema;


const TestimonialSchema = new Schema(
  {
      image: {
        type: String,
        required: true
      },

      name: {
        type: String,
        required: true
      },

      car: {
        type: String,
        required: true
      },

      description: {
        type: String,
        required: true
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

  
  
module.exports = mongoose.models.Testimonial || mongoose.model("Testimonial", TestimonialSchema);