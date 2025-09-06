const mongoose = require("mongoose");
const validator = require("validator");
const geocoder = require("../utils/geocoder");
const Schema = mongoose.Schema;

const ListingSchema = new Schema(
  {
    title: { type: String, required: [true, "please add this field"] },

    userId: {type: Schema.Types.ObjectId, ref: "User"},

    description: { type: String, required: [true, "please add this field"] },

    // package: { type: String, required: [true, "please add this field"] },
    
    make: { type: String, required: [true, "please add this field"] },
    
    model: { type: String, required: [true, "please add this field"] },
    
    year: { type: Number, required: [true, "please add this field"] },
    
    mileage: { type: Number, required: [true, "please add this field"] },
    
    carType: { type: String, required: [true, "please add this field"]},
    
    vehicleCondition: { type: String, required: [true, "please add this field"] },
    
    tinted: { type: Boolean, required: [true, "please add this field"] , description: 'true and false'  },
    
    interiorColor: { type: String, required: [true, "please add this field"] },
    
    exteriorColor: { type: String, required: [true, "please add this field"] },
    
    typeOfInsurance: { type: String, required: [true, "please add this field"] },
    
    insurance: { type: String },
    
    cylinders: { type: Number, required: [true, "please add this field"] },
    
    registrationExpiry: { type: Date, required: [true, "please add this field"] },
    
    spec: { type: String, required: [true, "please add this field"] },
    
    gearBox: { type: String, required: [true, "please add this field"] },
    
    warranty: { type: Boolean, required: [true, "please add this field"] , description: 'true and false'  },
    
    warrantyDate: { type: Date },
    
    owner: { type: String, required: [true, "please add this field"] },

    carPriceRange: { type: String, required: [true, "please add this field"] },
    
    carPrice: { type: Number, required: [true, "please add this field"] },
    
    negotiable: { type: Boolean, required: [true, "please add this field"] , description: 'true and false'  },
  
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

    region: { type: String },
    
    coverImage: { type: String },
        
    interiorImages: [{ type: String }],
    
    exteriorImages: [{ type: String }],
    
    view360: { type: String },
    
    phoneNumber: { type: String, required: [true, "please add this field"] },
    
    email: { type: String },
    
    whatsappNumber: { type: String, required: [true, "please add this field"] },

    engineOil: { type: Number },
    
    gearBoxOil: { type: Number },
    
    engineOilFilter: { type: Number },
    
    acFilter: { type: Number },
    
    airFilter: { type: Number },
    
    fuelFilter: { type: Number },
    
    sparkPlugs: { type: Number },
    
    frontBreakPads: { type: Number },
    
    rearBreakPads: { type: Number },
    
    frontBreakDiscs: { type: Number },
    
    rearBreakDiscs: { type: Number },
    
    battery: { type: Number },

    frontSize: { type: String },
    
    frontPrice: { type: Number },
    
    rearSize: { type: String },
    
    rearPrice: { type: Number },

    listingStatus: { type: Boolean , description: 'true and false' },
    
    status: {
      type: String,
      required: [true, "please fill this field"],
      enum: ["published", "pendingApproval", "pendingPayment", "expired"],
      default: "pendingApproval",
    },

    package: {
      type: String,
      required: [ true, "please fill this field"],
      enum: ["silver", "gold", "platinum" ]
    },

    startDay: {
      type: Date,
      default: Date.now()
    },

    privateSeller: { type: Boolean , description: 'true and false' },

    showRoomSeller: { type: Boolean , description: 'true and false' },

    boost: {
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

ListingSchema.virtual("chatrooms", {
  ref: "Chatroom",
  localField: "_id",
  foreignField: "listingId",
  justOne: false
});

async function listingPreSave(next) {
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


ListingSchema.pre("save", listingPreSave);
module.exports = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);