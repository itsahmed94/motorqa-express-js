const { AsyncHandler } = require("../middlewares/async");
const ErrorResponse = require("../utils/errorResponse");
const User = require("../models/User");
const mongoose = require('mongoose');
const Garage = require("../models/Garage");
const Testimonial = require("../models/Testimonial");
const Report = require("../models/Report")
const Listing = require("../models/Listing");
const { statuses } = require("../utils/status");
const moment = require("moment-timezone");



//get all unActive showroom user
exports.getUnActiveShowroomUser = AsyncHandler(async(req,res,next)=> {
    const showroomUser = await User.find({
        active: false
    })
    res.status(200).json({ data: showroomUser, message: "Found successfully", success: true})
})

//update unActive showRoom User 
exports.updateUnActiveShowRoomUser = AsyncHandler(async(req,res,next)=> {
    const { active } = req.params;
    const {id} = req.params;
    let showroomUser = await User.findOne({
        _id: mongoose.Types.ObjectId(id)
    })
    if(!showroomUser) throw new ErrorResponse("user not found", 404)
    await User.updateOne({
            _id: mongoose.Types.ObjectId(showroomUser._id)} ,
            { $set: { active },
            new: true
    })
    showroomUser = await User.findOne({
        _id: mongoose.Types.ObjectId(id)
    })
    res.status(200).json({ data: showroomUser, message: "Found successfully", success: true})
})


//update status for garage 
exports.updateUnActiveGarage = AsyncHandler(async(req,res,next)=> {
    const { active } = req.body;
    const { id } = req.params;

    let garage = await Garage.findOne({
        _id: mongoose.Types.ObjectId(id)
    });

    if (!garage) {
        return res.status(404).json({ message: "Garage not found", success: false });
    }

    garage.active = active;

    const data = await garage.save();

    res.status(200).json({ data: data, message: "Updated successfully", success: true });
});

//get all users 
exports.getUsers = AsyncHandler(async(req,res,next)=> {
    const users = await User.find({
        role:{ $in:  ["privateUser", "showroomUser"]}
    })
    res.status(200).json({data: users, message: "Found successfully", success: true})
})


//get all garageUsers 
exports.getGarageUsers = AsyncHandler(async( req,res,next)=> {
    const garageUsers = await User.find({
        role: "garageUser"
    })
    res.status(200).json({data: garageUsers, message: "Found successfully", success: true})
})

//ban user by admin
exports.banUser = AsyncHandler(async(req,res,next)=>{
    const {ban} = req.body;
    const {id} = req.params;
    let isUser = await User.findOne({
        _id: id
    })
    if(!isUser) throw new ErrorResponse("User not found", 404);
    const data = await User.findOneAndUpdate({
        _id:  isUser._id,
        $set: { ban },
        new: true 
    })
    res.status(200).json({ data: data, message: "Updated successfully", success: true})
})


//get all testimonials
exports.getTestimonials = AsyncHandler(async(req, res, next)=> {
    const testimonials = await Testimonial.find()
    res.status(200).json({data: testimonials, message: "Found successfully", success: true})
    
})

//get report List 
exports.getReports = AsyncHandler(async(req,res,next)=> {
    const reports = await Report.find().populate([{path: "userId", select: "fullName"}]);
    res.status(200).json({data: reports, message: "Found successfully", success: true})
})

//get pendingApproval listings
exports.getPendingListings = AsyncHandler(async(req,res,next)=>{
    const pendingListings = await Listing.find({
        status: statuses.pendingApproval.value
    })
    res.status(200).json({data: pendingListings , message: "Found successfully", success: true})
})

//listing status update by admin
exports.updateListingStatus = AsyncHandler(async(req,res,next)=> {
    const {status} = req.body;
    const {id} = req.params;
    let listing = await Listing.findOne({
        _id: id
    })
    if(!listing) throw new ErrorResponse("No listing found", 404);
    const data = await Listing.findOneAndUpdate({_id: listing._id},{ $set: {status}},{new: true})
    res.status(200).json({data: data, message: "Updated successfully", success: true})
})

//admin view
exports.adminView = AsyncHandler(async(req,res,next)=> {
    //since yesterday including today
    const yesterdayStart = moment().tz('Asia/Karachi').subtract(1, 'days').startOf('day').toDate();
    // const yesterdayEnd = moment().tz('Asia/Karachi').subtract(1, 'days').endOf('day').toDate();  
    const listings = await Listing.countDocuments({
        createdAt: {
            $gte: yesterdayStart,
            // $lte: yesterdayEnd
          }
    });
    const garageApproval = await Garage.countDocuments({
        active: false
    });
    const activeUsers = await User.countDocuments({
        
    });
    const reports = await Report.countDocuments();
    res.status(200).json({data: {listings,garageApproval,activeUsers,reports}, message: "Found successfully", success: true})
})




