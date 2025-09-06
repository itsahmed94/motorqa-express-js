const { Types } = require("mongoose");
const { AsyncHandler } = require("../middlewares/async");
const Listing = require("../models/Listing");
const visitListing = require("../models/VisitListing");
const ErrorResponse = require("../utils/errorResponse");
const { clearImage } = require("../utils/imageFile");
const fs = require('fs')
const moment = require("moment-timezone");
const { statuses } = require("../utils/status");
const Report = require("../models/Report");


//create list
exports.createList = AsyncHandler(async(req,res,next)=> {
    let interiorImages = req.file.interiorImages || [];
    let exteriorImages = req.file.exteriorImages || [];
    let coverImage = "";
    let view360 = "";
    let user = req.user;
    try {
        const {
            title,
            description,
            make,
            model,
            year,
            mileage,
            carType,
            vehicleCondition,
            tinted,
            interiorColor,
            exteriorColor,
            typeOfInsurance,
            insurance,
            cylinders,
            registrationExpiry,
            spec,
            gearBox,
            warranty,
            warrantyDate,
            owner,
            carPriceRange,
            carPrice,
            negotiable,
            long,
            lat,
            region,
            phoneNumber,
            email,
            whatsappNumber,
            engineOil,
            gearBoxOil,
            engineOilFilter,
            acFilter,
            airFilter,
            fuelFilter,
            sparkPlugs,
            frontBreakPads,
            rearBreakPads,
            frontBreakDiscs,
            rearBreakDiscs,
            battery,
            frontSize,
            frontPrice,
            rearSize,
            rearPrice,
            listingStatus,
            package
    
        } =  req.body;
        let     { 
            coverImage,
            interiorImages,
            exteriorImages,
            view360 
        } = req.file
        if (interiorImages && !(interiorImages instanceof Array)) interiorImages = [interiorImages]
        if (exteriorImages && !(exteriorImages instanceof Array)) exteriorImages = [exteriorImages]
        const addList = new Listing({
            userId: user._id,
            title,
            description,
            make,
            model,
            year,
            mileage,
            carType,
            vehicleCondition,
            tinted,
            interiorColor,
            exteriorColor,
            typeOfInsurance,
            insurance,
            cylinders,
            registrationExpiry,
            spec,
            gearBox,
            warranty,
            warrantyDate,
            owner,
            carPriceRange,
            carPrice,
            negotiable,
            long,
            lat,
            region,
            coverImage,
            interiorImages,
            exteriorImages,
            view360,
            phoneNumber,
            email,
            whatsappNumber,
            engineOil,
            gearBoxOil,
            engineOilFilter,
            acFilter,
            airFilter,
            fuelFilter,
            sparkPlugs,
            frontBreakPads,
            rearBreakPads,
            frontBreakDiscs,
            rearBreakDiscs,
            battery,
            frontSize,
            frontPrice,
            rearSize,
            rearPrice,
            listingStatus,
            package,
            privateSeller: user.role === "privateUser" ? true : false,
            showRoomSeller: user.role === "showroomUser" ? true : false,
        })
        
        const data = await addList.save()
    
        res.status(200).json({data: data, message: "Created successfully", success: true})
    } catch (error) {
        // if (interiorImages) interiorImages.map((i) => clearImage(i))
        // if (exteriorImages) exteriorImages.map((e) => clearImage(e))
        // if (coverImage) clearImage(coverImage)
        // if (view360) clearImage(view360)
        if (interiorImages) interiorImages.map((i) => {
            if (fs.existsSync(i)) clearImage(i)
        })
        if (exteriorImages) exteriorImages.map((e) => {
            if (fs.existsSync(e)) clearImage(e)
        })
        if (coverImage && fs.existsSync(coverImage)) clearImage(coverImage)
        if (view360 && fs.existsSync(view360)) clearImage(view360)
        next(error)
        // res.status(400).json({error: error.message, success: false})
    }
    
});


//get list details by id 
exports.getListing = AsyncHandler(async(req, res, next)=> {
    const {id} = req.params;
    const getList = await Listing.findOne({_id: id})
    if(!getList) {
        throw new ErrorResponse("Details not found", 404)
    }
    res.status(200).json({data: getList, message: "Found successfully", success: true})
})

//get all listings
exports.getListings = AsyncHandler(async(req, res, next)=> {
    const listings = await Listing.find({
        status: statuses.published.value
    }).sort({"startDay": -1})
    res.status(200).json({ data: listings, message: "Found successfully", success: true })
})


//delete listing by id
exports.deleteListing = AsyncHandler(async(req, res, next)=> {
    const {id} = req.params;
    const getList = await Listing.findOne({_id: id})
    if(!getList) {
        throw new ErrorResponse("Details not found", 404)
    }
    await Listing.deleteOne({
        _id: id
    })
     // delete images from folder
     if (getList.coverImage) clearImage(getList.coverImage)
     if (getList.interiorImages && getList.interiorImages.length > 0) {
         getList.interiorImages.map((i) => clearImage(i))
     }
     if (getList.exteriorImages && getList.exteriorImages.length > 0) {
         getList.exteriorImages.map((e) => clearImage(e))
     }
     if (getList.view360) clearImage(getList.view360)

    res.status(200).json({data: getList, message: "deleted successfully", success: true})
})


//get cars by carType
exports.getCars = AsyncHandler(async(req, res, next)=> {
    const {vehicleType} = req.query;
    const cars = await Listing.find({
        carType: vehicleType
    })
    res.status(200).json({data: cars, message: "Found successfully", success: true})
})

//get cars by make
exports.getCarsByBrand = AsyncHandler(async(req, res, next)=> {
    const {brand} = req.query;
    const cars = await Listing.find({
        make: brand
    })
    res.status(200).json({data: cars, message: "Found successfully", success: true})
})

//get cars by year
exports.getCarsByYear = AsyncHandler(async(req, res, next)=> {
    const {Year} = req.query;
    const cars = await Listing.find({
        year: Year
    })
    res.status(200).json({data: cars, message: "Found successfully", success: true})
})

//get cars by price
exports.getCarsByPrice = AsyncHandler(async(req, res, next)=> {
    const {price} = req.query;
    const cars = await Listing.find({
        $or: [
            { carPrice: { $lte: price } },
            { carPrice: { $gte: price } },
        ]    
    })
    res.status(200).json({data: cars, message: "Found successfully", success: true})
})


//get used cars
exports.getUsedCars = AsyncHandler(async(req,res,next)=> {
    const usedCars = await Listing.find({
        vehicleCondition: "used" 
    })
    res.status(200).json({data: usedCars, message: "Found successfully", success: true})
})

//get new cars
exports.getNewCars = AsyncHandler (async(req,res,next)=> {
    const newCars = await Listing.find({
        vehicleCondition: "new" 

    })
    res.status(200).json({ data: newCars, message: "Found successfully", success: true})
})

//get Cars by  make model year seller
exports.getCarsByFeatures = AsyncHandler(async(req,res,next)=> {
    const {carMake, carModel, Year, seller } = req.query;
    // if (!carMake || !Year) {
    //     return res.status(400).json({ success: false, message: 'Make and year are required fields' });
    //   }
    let query = {};
    if (carMake) query.make = carMake;
    if (carModel) query.model = carModel;
    if (Year) query.year = Year;
    if (seller) query.role = seller;
    const cars = await Listing.find(query).exec();
    res.status(200).json({data: cars, message: "Found successfully", success: true})
}) 


//visit listing 
exports.createVisitListing = AsyncHandler(async(req,res,next)=> {
    const {id} = req.params;
    const user = req.user;
    const listing = await Listing.findOne({
        _id: id
    })
    if(!listing) throw new ErrorResponse("Listing not found", 404)
    if(listing.userId.toString() !== user._id.toString()) {
        // const date = moment.tz('Asia/Karachi');
        const startOfWeek = moment().toDate();
        const visitList = new visitListing({
            listingId: id,
            userId: user._id,
            date: startOfWeek
        })
        await visitList.save();
        res.status(200).json({data: visitList, message: "Visit successfully", success: true})
    } else {
        res.status(200).json({ data: listing, message: "Found successfully", success: true})
    }
})


//boost listing 
exports.boostListing = AsyncHandler(async(req,res,next)=> {
    const user = req.user;
    const {id} = req.params;
    try {
    let listing = await Listing.findOne({
        _id: id,
        userId: user._id
    })
    if(!listing) throw new ErrorResponse("No listing found", "404");
    const package = listing.package;
    let boostCount;
    if (package === "gold") {
      boostCount = 1;
    } else if (package === "platinum") {
      boostCount = 2;
    } else {
      return res.status(400).json({ message: "Invalid package", success: false });
    }
    if (listing.boost >= boostCount) {
      return res.status(400).json({ message: "Boost limit exceeded", success: false });
    }

    listing.boost += 1;
    listing.startDay = moment.now();
    await listing.save();
    listing = await Listing.findOne({
        _id: id,
        userId: user._id
    })
    res.status(200).json({data: listing, message: "Updated successfully", success: true })
    } catch (error) {
    return next(error);
    }
   
})