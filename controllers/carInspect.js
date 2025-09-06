const { AsyncHandler } = require("../middlewares/async");
const bcrypt = require("bcrypt");
const ErrorResponse = require("../utils/errorResponse");
const sendEmail = require("../middlewares/sendEmail");
const mongoose = require('mongoose');
const carInspect = require("../models/CarInspect");



//create car inspect details
exports.createCarInspect = AsyncHandler(async(req, res, next)=> {
    try {
        const {name, email, phone, car, price } = req.body;
        const carInspection = await carInspect.create({
            name, email, phone, car, price
        })
        res.status(200).json({data: carInspection, message: "Created successfully", success: true})
    } catch (error) {
        res.status(400).json({ error: error.message, success: false})
    }
 
})

//get car inspect details by id
exports.getCarInspect = AsyncHandler(async(req, res, next)=> {
    const {id} = req.params;
    const getInspectDetails = await carInspect.findOne({_id: id})
    if(!getInspectDetails) {
        throw new ErrorResponse("Details not found", 404)
    }
    res.status(200).json({data: getInspectDetails, message: "Found successfully", success: true})
})