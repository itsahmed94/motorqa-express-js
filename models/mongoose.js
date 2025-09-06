const mongoose = require('mongoose');

// main().catch(err => console.log(err));

exports.MongooseConnect = async function main() {
    try{
        await mongoose.connect('mongodb+srv://ahmed:Ahmed1234@cluster0.in4qx.mongodb.net/Motorqa-App')
        console.log('Mongoose connected ')
    }catch(err) {
        console.log(err,'mongoose error ')
    }
}