const { AsyncHandler } = require("../middlewares/async");
const ErrorResponse = require("../utils/errorResponse");
const Testimonial = require("../models/Testimonial");
const { clearImage } = require("../utils/imageFile");

// create testimonial
exports.createTestimonial = AsyncHandler(async(req, res, next)=> {
    let { 
        name,
        car,
        description,

      } = req.body;
    let file = req.file
    try {
      const testimonial = new Testimonial({
        name,
        car,
        description,
        image: file.name || ''
      })
      
      const data = await testimonial.save()
      res.status(200).json({data: data, message: "Created successfully", success: true})
    } catch (error) {
      clearImage(file.name)  
      next(error)
    }
  })

exports.getTestimonialList = AsyncHandler(async(req, res, next)=> {
    const testimonials = await Testimonial.find({ }).sort({createdAt: -1}).limit(10)
    res.status(200).json({data: testimonials, message: "Found successfully", success: true})
    
  })