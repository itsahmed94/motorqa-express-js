const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const geocoder = require("../utils/geocoder");


const GarageSchema = new Schema(
  {
      logo: {
        type: String,
        required: true
      },

      userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
      },

      title: {
        type: String,
        required: true
      },

      reviewsCount: {
        type: Number,
        default: 0,
      },

      location: {
        type: {   
        type: String,
        enum: ["Point"]
        },
        coordinates: {
          type: [Number],
          index: "2dsphere",
        },
        formattedAddress: String,
        street: String,
        city: String,
        state: String,
        zipcode: String,
        country: String,  
      },
  
      long: Number,
      lat: Number,

      availableFrom: {
        type: Date,
        required: true,
        default: Date
      },

      collectBookable: {
        type: Boolean,
        description: 'true and false'
      },

      founded: {
        type: String,
        required: true
      },

      carRepair: {
        type: [
            {
          type: String,
          
        }
       ]
      },

      description: {
        type: String,
        required: true
      },

      openingHours: {
        monday: {
          opening: {
            type: String,
            default: 'Closed'
          },
          closing: {
            type: String,
            default: 'Closed'
          }
        },
        tuesday: {
          opening: {
            type: String,
            default: 'Closed'
          },
          closing: {
            type: String,
            default: 'Closed'
          }
        },
        wednesday: {
          opening: {
            type: String,
            default: 'Closed'
          },
          closing: {
            type: String,
            default: 'Closed'
          }
        },
        thursday: {
          opening: {
            type: String,
            default: 'Closed'
          },
          closing: {
            type: String,
            default: 'Closed'
          }
        },
        friday: {
          opening: {
            type: String,
            default: 'Closed'
          },
          closing: {
            type: String,
            default: 'Closed'
          }
        },
        saturday: {
          opening: {
            type: String,
            default: 'Closed'
          },
          closing: {
            type: String,
            default: 'Closed'
          }
        },
        sunday: {
          opening: {
            type: String,
            default: 'Closed'
          },
          closing: {
            type: String,
            default: 'Closed'
          }
        }
      },

      reviewsAvg: {
        type: Number,
        default: 0
      },

      mobileGarage: {
        type: Boolean,
        description: 'true and false'
      },
    
      slotLimit: {
        type: Number,
        default: 0
      },

      active: { type: Boolean , description: 'true and false' , default: false}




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

GarageSchema.virtual("bookings", {
  ref: "Booking",
  localField: "_id",
  foreignField: "garageId",
  justOne: false
});

GarageSchema.virtual("services", {
  ref: "Services",
  localField: "_id",
  foreignField: "garageId",
  justOne: false
});

async function garagePreSave(next) {
    try {
      const { long, lat } = this;
      if (long && lat) {
        const loc = await geocoder.reverse({
          lat,
          lon: long,
        });
        this.location = {
          type: "Point",
          coordinates: [long, lat],
          formattedAddress: loc[0].formattedAddress,
          street: loc[0].streetName,
          city: loc[0].city,
          state: loc[0].stateCode,
          zipcode: loc[0].zipcode,
          country: loc[0].country,
        };
      this.long = undefined;
      this.lat = undefined;
      }
      next();
    } catch (error) {
      next(error);
    }
  }
  
  
GarageSchema.pre("save", garagePreSave);
module.exports = mongoose.models.Garage || mongoose.model("Garage", GarageSchema);