const { AsyncHandler } = require("../middlewares/async");
const ErrorResponse = require("../utils/errorResponse");
const mongoose = require('mongoose');
const Reviews = require("../models/Reviews");
const Garage = require("../models/Garage");
const Booking = require("../models/Booking");
const { statuses } = require("../utils/status");



//create reviews
exports.createReviews = AsyncHandler(async(req,res,next)=> {
    const {title, description, score, recommend} = req.body;
    const {id} = req.params;
    const user = req.user;
    const isGarage = await Garage.findOne({
        _id: id
    })
    if(!isGarage) throw new ErrorResponse("Garage not found", 404)
    const isBooking = await Booking.findOne({
        user: user._id
    })
    if(!isBooking) throw new ErrorResponse("You have not booking yet, please book", 400)
    if(isBooking.status !== statuses.completed.value) throw new ErrorResponse("Booking is not closed yet", 400)
    const review = new Reviews({
        garageId: id, userId : user._id, title, description, score, recommend
    })
    const data = await review.save();
    const result = await Reviews.aggregate(
        [
            {
                $match: {
                  garageId: mongoose.Types.ObjectId(id)
                },
              },         
            {
                $group:
            {
                _id: "$garageId",
                avgRatings: { $avg: "$score"},
              }
            }
        ]
     )
    const avgRating = result.length > 0 ? result[0].avgRatings : 0;
    isGarage.reviewsAvg = avgRating.toFixed(2);
    await isGarage.save();
    await Garage.updateOne({ _id: id}, { $inc: { 'reviewsCount': 1}}, { new: true});
    res.status(200).json({ data: data, avg: result, message: "Created successfully", success: true})
})


//get review list
exports.getReviewList = AsyncHandler(async(req,res,next)=> {
    const {id} = req.params;
    const isGarage = await Garage.findOne({
        _id: id
    })
    if(!isGarage) throw new ErrorResponse("Garage not found", 404)
    const reviews = await Reviews.find({garageId: id}).populate({ path: "userId", select: "fullName" })
    const result = await Reviews.aggregate(
        [
            {
                $match: {
                  garageId: mongoose.Types.ObjectId(id)
                },
              },         
            {
                $group:
            {
                _id: "$garageId",
                avgRatings: { $avg: "$score"},
              }
            },
        ]
     )
    res.status(200).json({data: reviews, avg: result, message: "Found successfully", success: true})
})
