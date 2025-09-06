const express = require('express')
const router = express.Router()
const userRoute = require('./user')
const listingRoute = require('./listing')
const carInspectRoute = require('./carInspect')
const contactRoute = require('./contact')
const garageRoute = require('./garage')
const reviewsRoute = require('./reviews')
const servicesRoute = require('./services')
const bookingRoute = require('./booking')
const testimonialRoute = require('./testimonial')
const adminRoute = require('./admin')
const reportRoute = require('./report')
const messageRoute = require('./message')
const chatroomRoute = require('./chatroom')


router.get('/', (req, res) => {
  res.render('about', { title: 'about' })
})

router.use('/user', userRoute)

router.use('/listing', listingRoute)

router.use('/carInspect', carInspectRoute)

router.use('/contact', contactRoute)

router.use('/garage', garageRoute)

router.use('/reviews', reviewsRoute)

router.use('/services', servicesRoute)

router.use('/booking', bookingRoute)

router.use('/testimonial', testimonialRoute)

router.use('/admin', adminRoute)

router.use('/report', reportRoute)

router.use('/message', messageRoute)

router.use('/chatroom', chatroomRoute)
















module.exports = router 