const { AsyncHandler } = require("../middlewares/async");
const ErrorResponse = require("../utils/errorResponse");
const mongoose = require('mongoose');
const User = require("../models/User");
const Listing = require("../models/Listing");
const Report = require("../models/Report");



//create report
exports.createReport = AsyncHandler(async(req,res,next)=> {
    const {id} = req.params;
    const { description} = req.body;
    const user = req.user;
    const isUser = await User.findOne({
        _id: user._id
    })
    if(!isUser) throw new ErrorResponse("User not found", 404)
    const isListing = await Listing.findOne({
        _id: id
    })
    if(!isListing) throw new ErrorResponse("Listing not found", 404)
    const report = new Report({
        listingId: isListing._id,
        description,
        userId: isUser._id
    })
    const data = await report.save();
    res.status(200).json({data: data, message: "Created successfully", success: true})

})

//get report by id
exports.getReport = AsyncHandler(async(req,res,next)=> {
    const {id} = req.params;
    const report = await Report.findOne({
        _id: id
    }).populate([{path: "userId", select: "fullName"}])
    if(!report) throw new ErrorResponse("Report not found", 404)
    res.status(200).json({data: report, message: "Found successfully", success: true})
})

//get report list
exports.getReportList = AsyncHandler(async(req,res,next)=> {
    const user = req.user;
    const listing = await Listing.findOne({
        userId: user._id
    })
    if(!listing) throw new ErrorResponse("You have not any Report", 400)
    const reports = await Report.find({
        listingId: listing._id
    }).populate([{path: "userId", select: "fullName"}]);
    res.status(200).json({data: reports, message: "Found successfully", success: true})
})


