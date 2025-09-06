const fs = require('fs')
const path = require('path');


exports.clearImage = async (filename) => {
  
    try {
    filename = path.join(__dirname, '..', process.env.FILE_UPLOAD_PATH, filename)
    // console.log('File path:', filename)
    fs.unlink(filename, (err) => console.log(err))
    } catch (err) {
      console.log(err)
    }
  }