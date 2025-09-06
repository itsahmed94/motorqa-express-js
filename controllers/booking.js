const { AsyncHandler } = require("../middlewares/async");
const ErrorResponse = require("../utils/errorResponse");
const mongoose = require('mongoose');
const Booking = require("../models/Booking");
const Garage = require("../models/Garage");
const Service = require("../models/Service");
const moment = require("moment-timezone");
// const { dateTimeZone } = require("../utils");



//create booking
exports.createBooking = AsyncHandler(async (req, res, next) => {
    let { serviceId, bookingDate } = req.body;
    const { id } = req.params;
    const user = req.user;
    const isGarage = await Garage.findOne({
      _id: id,
    });
    if (!isGarage) throw new ErrorResponse("Garage not found", 404);
  
    const isService = await Service.findOne({
      _id: serviceId,
      garageId: mongoose.Types.ObjectId(id),
    });
    if (!isService) throw new ErrorResponse("Service not found", 404);
  
    const localTimezone = isGarage.timezone; // get the local timezone of the garage
    const utcTimezone = "UTC"; // set the UTC timezone
    const format = "YYYY-MM-DD"; // set the format of the date
  
    const localBookingDate = moment.tz(bookingDate, format, localTimezone); // convert the booking date to local timezone
    const utcBookingDate = localBookingDate.clone().tz(utcTimezone); // convert the booking date to UTC timezone
  
    const slotLimit = isGarage.slotLimit;
    let nextBookingDate = utcBookingDate;
  
    const booking = new Booking({
      garageId: id,
      userId: user._id,
      serviceId,
      bookingDate: nextBookingDate,
    });
  
    const data = await booking.save();

    const bookingCount = await Booking.countDocuments({
      garageId: id,
      bookingDate: utcBookingDate,
    });
  
    if (bookingCount === slotLimit) {
      const nextDayDate = localBookingDate.clone().add(1, "day"); // calculate next day date in local timezone
      const nextDayDateUTC = nextDayDate.clone().tz(utcTimezone); // convert next day date to UTC timezone
      const updatedGarage = await Garage.findByIdAndUpdate(
        id,
        { $set: { availableFrom: nextDayDateUTC } },
        { new: true }
      );
    } else {
      await Garage.findByIdAndUpdate(
        id,
        { $set: { availableFrom: utcBookingDate } }, // set availableFrom to the UTC booking date
        { new: true }
      );
    }
  
    res.status(200).json({
      data: data,
      count: bookingCount,
      message: "Created successfully",
      success: true,
    });
});
  










// exports.createBooking = AsyncHandler(async(req,res,next)=> {
//     const {serviceId, bookingDate } = req.body;
//     const {id} = req.params;
//     const user = req.user;

//     const garage = await Garage.findOne(id);
//     if(!garage) {
//         throw new ErrorResponse("Garage not found", 404);
//     }

//     const service = await Service.findOne({
//         _id: serviceId,
//         garageId: mongoose.Types.ObjectId(id)
//     });
//     if(!service) {
//         throw new ErrorResponse("Service not found", 404);
//     }

//     const booking = new Booking({
//         garageId: id,
//         userId: user._id,
//         serviceId, 
//         bookingDate
//     });
//     const data = await booking.save();

//     const timezone = "Asia/Karachi"; 
//     const bookingDateInTimezone = moment.tz(bookingDate, timezone);
//     const nextDayDateInTimezone = bookingDateInTimezone.clone().add(1, 'day');
//     const nextDayDate = nextDayDateInTimezone.toDate();
//     const nextDayDateUTC = moment.utc(nextDayDate); 
//     console.log(nextDayDateUTC, "nextDayDateUTC");

//     const updatedGarage = await Garage.findByIdAndUpdate(
//         id,
//         { $set: { availableFrom: nextDayDateUTC } },
//         { new: true }
//     );

//     const availableFromInTimezone = moment.tz(updatedGarage.availableFrom, timezone).format();
//     console.log(availableFromInTimezone, "availableFromInTimezone");

//     res.status(200).json({data: data, message: "Created successfully", success: true});
// });

