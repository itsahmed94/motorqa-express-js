const { AsyncHandler } = require("../middlewares/async");
const ErrorResponse = require("../utils/errorResponse");
const mongoose = require('mongoose');
const Service = require("../models/Service");
const Garage = require("../models/Garage");



//create service
exports.createService = AsyncHandler(async(req,res,next)=> {
    const {serviceName, price, item } = req.body;
    const { id} = req.params;
    const isGarage = await Garage.findOne({
        _id: id
    })
    if(!isGarage) throw new ErrorResponse("Garage not found", 404)
    const service = new Service({
        garageId: id, 
        serviceName, 
        price, 
        item
    })
    const data = await service.save();
    res.status(200).json({data: data, message: "Created successfully", success: true})
})


//get service list
exports.getServiceList = AsyncHandler(async(req,res,next)=> {
    const {id} = req.params;
    const isGarage = await Garage.findOne({
        _id: id
    })
    if(!isGarage) throw new ErrorResponse("Garage not found", 404)
    const services = await Service.find({garageId: id})
    res.status(200).json({data: services, message: "Found successfully", success: true})

})

