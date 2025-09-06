const { AsyncHandler } = require("../middlewares/async");
const sendEmail = require("../middlewares/sendEmail");
const Contact = require("../models/Contact");
const ErrorResponse = require("../utils/errorResponse");


//create contact
exports.createContact = AsyncHandler(async(req,res,next)=> {
    let {name, email, phone, subject, message} =  req.body;
    try {
    // const contact = await Contact.create({
    //     name, email, phone, subject, message
    // });
   const data = await sendEmail({
        email,
        subject,
        name,
        phone,
        message
        
      })
    res.status(200).json({data: data, message: "Created successfully", success: true})
        
    } catch (error) {
    res.status(400).json({ error: error.message, success: false})
    }
    
});
