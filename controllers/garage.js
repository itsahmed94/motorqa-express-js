const { AsyncHandler } = require("../middlewares/async");
const ErrorResponse = require("../utils/errorResponse");
const sendEmail = require("../middlewares/sendEmail");
const mongoose = require('mongoose');
const Garage = require("../models/Garage");
const Booking = require("../models/Booking");
const { clearImage } = require("../utils/imageFile");
const { checkIsStringify } = require("../utils/parser");



//create garage details
exports.createGarage = AsyncHandler(async(req, res, next)=> {
  let { 
    title,
    long,
    lat,
    collectBookable,
    founded,
    carRepair,
    description,
    openingHours,
    mobileGarage
  } = req.body;
  let file = req.file  
  try {
      openingHours = await checkIsStringify(openingHours)
      const garageDetails = new Garage({
        title,
        long,
        lat,
        collectBookable,
        founded,
        carRepair,
        description,
        openingHours,
        mobileGarage,
        logo: file.name || ''
      })
  
      const data = await garageDetails.save()
      res.status(200).json({data: data, message: "Created successfully", success: true})
    } catch (error) {
      clearImage(file.name)  
      next(error)
    }
  })

//get garage details by id 
exports.getGarage = AsyncHandler(async(req, res, next)=> {
    const {id} = req.params;
    const getGarage = await Garage.findOne({_id: id})
    if(!getGarage) {
        throw new ErrorResponse("Details not found", 404)
    }
    res.status(200).json({data: getGarage, message: "Found successfully", success: true})
})


//get All garage List
exports.getGarageList = AsyncHandler(async(req, res, next)=> {
  const garages = await Garage.find()
  res.status(200).json({data: garages, message: "Found successfully", success: true})
})

//get 10 garage List with max reviews
exports.getGaragesByReviews = AsyncHandler(async(req, res, next)=> {
  const openBookings = await Booking.find({ status: "open" }).select("garageId");
  const garageIds = openBookings.map(booking => booking.garageId);
  const garages = await Garage.find({ _id: { $in: garageIds } }).populate(['bookings', 'services']).sort({ reviewsCount: -1 }).limit(10);
  res.status(200).json({data: garages, message: "Found successfully", success: true})
})
