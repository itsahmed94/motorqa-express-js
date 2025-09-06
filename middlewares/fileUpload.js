const ErrorResponse = require('../utils/errorResponse')
const path = require('path')
const { AsyncHandler } = require('./async')



exports.uploadImage = AsyncHandler(async function (req, res, next) {
    if (!req.files && req.method === 'PUT') {
      req.file = null
      return next()
    }
    const file = req.files.file
  
    // Create custom filename
    file.name = `photo_${Date.now()}${path.parse(file.name).ext}`
  
    //
    // #region upload image code
  
    var keyName = process.env.FILE_UPLOAD_PATH  + file.name
    // var objectParams = {
    //   Bucket: process.env.AWS_BUCKET_NAME,
    //   Key: keyName, // yahan image name aigi
    //   Body: file.data,
    //   ACL: 'public-read', // ye publically available kar raha hai image ya file ko
    //   ContentType: file.mimetype, // ye lazmi dena warna link pe image view nhi hogi
    // }
    
  
    // try {
    //   await new AWS.S3({ apiVersion: '2006-03-01' })
    //     .putObject(objectParams)
    //     .promise()
    //   req.file = file
    //   next()
    // } catch (err) {
    //   console.error(err)
    //   return next(new ErrorResponse(`Problem with file upload.`, 500))
    // }
    // #endregion upload image code
  
    file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`, async (err) => {
      if (err) {
        console.error(err)
        return next(new ErrorResponse(`Problem with file upload.`, 500))
      }
      req.file = file
      next(err)
    })
  })


  
  /**
   *
   * @function validateImage middleware
   * @desc    validate file is an image
   * @access  Private
   *
   */
  
  exports.validateImage = AsyncHandler(async function (req, res, next) {
    if (!req.files && req.method === 'PUT') {
      // console.log('put')
      return next()
    }
    if (!req.files) {
      return next(new ErrorResponse(`Please Upload a logo.`, 400))
    }
  
    const file = req.files.file
  
    // Make sure the file is a photo
    if (!file.mimetype.startsWith('image')) {
      return next(new ErrorResponse(`Please Upload an image file.`, 400))
    }
    // CHeck file size
    if (file.size > process.env.MAX_FILE_UPLOAD) {
      return next(
        new ErrorResponse(
          `Please Upload an image less than. ${process.env.MAX_FILE_UPLOAD}`,
          400
        )
      )
    }
    next()
  })



/**
 *
 * @function uploadImagesByName middleware
 * @desc    upload image
 * @access  Private
 *
 */

exports.uploadImagesByName = AsyncHandler(async function (req, res, next) {
    let fieldNames = req.fieldNames || []
  
    if (!req.files && req.method === 'PUT') {
      req.file = {}
      return next()
    }
  
    let fileObj = {}
    let promises = []
    // #region upload image code
  
    // #endregion upload image code
  
    if (req.files) {
      fieldNames.map((field) => {
        const file = req.files[field.name]
        if (file) {
          if (file instanceof Array) {
            fileObj[field.name] = []
            file.map((f) => {
              f.name = `photo_${field.name.toLowerCase()}_${Date.now()}${
                path.parse(f.name).ext
              }`
              // console.log(f)
              fileObj[field.name].push(f.name)
            //   var keyName = process.env.FILE_UPLOAD_PATH + f.name
            //   var objectParams = {
            //     Bucket: process.env.AWS_BUCKET_NAME,
            //     Key: keyName, // yahan image name aigi
            //     Body: f.data,
            //     ACL: 'public-read', // ye publically available kar raha hai image ya file ko
            //     ContentType: f.mimetype, // ye lazmi dena warna link pe image view nhi hogi
            //   }
  
            //   promises.push(
            //     new AWS.S3({ apiVersion: '2006-03-01' })
            //       .putObject(objectParams)
            //       .promise()
            //   )
              promises.push(f.mv(`${process.env.FILE_UPLOAD_PATH}/${f.name}`))
            })
          } else {
            file.name = `photo_${field.name.toLowerCase()}_${Date.now()}${
              path.parse(file.name).ext
            }`
            var keyName = process.env.FILE_UPLOAD_PATH + file.name
            // var objectParams = {
            //   Bucket: process.env.AWS_BUCKET_NAME,
            //   Key: keyName, // yahan image name aigi
            //   Body: file.data,
            //   ACL: 'public-read', // ye publically available kar raha hai image ya file ko
            //   ContentType: file.mimetype, // ye lazmi dena warna link pe image view nhi hogi
            // }
            fileObj[field.name] = file.name
            // promises.push(
            //   new AWS.S3({ apiVersion: '2006-03-01' })
            //     .putObject(objectParams)
            //     .promise()
            // )
            promises.push(file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`))
          }
        }
      })
      try {
        await Promise.all(promises)
      } catch (err) {
        console.error(err)
        return next(new ErrorResponse(`Problem with file upload.`, 500))
      }
    }
    // console.log(data)
    req.file = fileObj
    // console.log(fileObj)
    next()
  })



  /**
 *
 * @function validateImagesByName function
 * @desc    validateImagesByName function  return middleware
 * @access  Private
 *
 */

  exports.validateImagesByName = (fieldNames = [], mimetype = 'image') =>
  AsyncHandler(async function (req, res, next) {
    req.fieldNames = fieldNames
    if (!req.files && req.method === 'PUT') {
      return next()
    }
    const isReq = fieldNames.find((field) => field.required)

    if (isReq && (!req.files || !req.files[isReq.name])) {
      return next(
        new ErrorResponse(`Please Upload a Pic of ${isReq.name}.`, 400)
      )
    }
    const isSingle = fieldNames.find((field) => {
      if (req.files) {
        const file = req.files[field.name]
        return !field.multi && file instanceof Array
      } else return false
    })
    // Make sure the if file is single require
    if (isSingle) {
      return next(
        new ErrorResponse(`Please Upload one file of ${isSingle.name}.`, 400)
      )
    }
    const docType = ['png', 'jpg', 'jpeg']

    // console.log(file)
    // Make sure the file is a photo

    const isImg = fieldNames.find((field) => {
      if (req.files && req.files[field.name]) {
        const file = req.files[field.name]
        if (file instanceof Array) {
          return (
            file &&
            file
              .map((f) => {
                const type = (
                  f.name.slice(f.name.lastIndexOf('.') + 1) || ''
                ).toLowerCase()
                return f.mimetype.startsWith(mimetype) || docType.includes(type)
              })
              .includes(false)
          )
        } else {
          const type = (
            file.name.slice(file.name.lastIndexOf('.') + 1) || ''
          ).toLowerCase()
          if (file.mimetype.startsWith(mimetype))
            return !file.mimetype.startsWith(mimetype)
          else return !docType.includes(type)
        }
      } else return false
    })

    // Make sure the file is a photo
    if (isImg) {
      return next(
        new ErrorResponse(`Please Upload an ${mimetype} or pdf file.`, 400)
      )
    }
    const fileSize = fieldNames.find((field) => {
      if (req.files) {
        const file = req.files[field.name]
        if (file instanceof Array)
          return (
            file &&
            file
              .map((f) => f.size < process.env.MAX_FILE_UPLOAD)
              .includes(false)
          )
        else {
          return file && file.size > process.env.MAX_FILE_UPLOAD
        }
      } else return false
    })

    // CHeck file size
    if (fileSize) {
      return next(
        new ErrorResponse(
          `Please Upload an ${mimetype} less than. ${process.env.MAX_FILE_UPLOAD}`,
          400
        )
      )
    }
    next()
  })




exports.uploadFilesByName = AsyncHandler(async function (req, res, next) {
  let fieldNames = req.fieldNames || []

  if (!req.files && req.method === 'PUT') {
    req.file = {}
    return next()
  }

  let fileObj = {}
  let promises = []
  // #region upload image code

  // #endregion upload image code

  if (req.files) {
    fieldNames.map((field) => {
      const file = req.files[field.name]
      if (file) {
        if (file instanceof Array) {
          fileObj[field.name] = []
          file.map((f) => {
            // console.log(f)
            f.originalName= f.name
            // f.name = `file_${field.name.toLowerCase()}_${Date.now()}${
              f.name = `${Date.now()}${
              path.parse(f.name).ext
            }`
            // console.log(f)
            let clone = {...f}
            delete clone.data
            fileObj[field.name].push(clone)
            var keyName = process.env.FILE_UPLOAD_PATH + f.name
            // var objectParams = {
            //   Bucket: process.env.AWS_BUCKET_NAME,
            //   Key: keyName, // yahan image name aigi
            //   Body: f.data,
            //   ACL: 'public-read', // ye publically available kar raha hai image ya file ko
            //   ContentType: f.mimetype, // ye lazmi dena warna link pe image view nhi hogi
            // }

            // promises.push(
            //   new AWS.S3({ apiVersion: '2006-03-01' })
            //     .putObject(objectParams)
            //     .promise()
            // )
            promises.push(f.mv(`${process.env.FILE_UPLOAD_PATH}/${f.name}`))
          })
        } else {
          // console.log(field)
          file.originalName = file.name 
          // file.name = `file_${field.name.toLowerCase()}_${Date.now()}${
            file.name = `${Date.now()}${
            path.parse(file.name).ext
          }`
          var keyName = process.env.FILE_UPLOAD_PATH + file.name
          // var objectParams = {
          //   Bucket: process.env.AWS_BUCKET_NAME,
          //   Key: keyName, // yahan image name aigi
          //   Body: file.data,
          //   ACL: 'public-read', // ye publically available kar raha hai image ya file ko
          //   ContentType: file.mimetype, // ye lazmi dena warna link pe image view nhi hogi
          // }
          let clone = {...file}
          delete clone.data
          fileObj[field.name] = field.multi? [clone]: clone
          // promises.push(
          //   new AWS.S3({ apiVersion: '2006-03-01' })
          //     .putObject(objectParams)
          //     .promise()
          // )
          promises.push(file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`))
        }
      }
    })
    try {
      await Promise.all(promises)
    } catch (err) {
      console.error(err)
      return next(new ErrorResponse(`Problem with file upload.`, 500))
    }
  }
  // console.log(data)
  req.file = fileObj
  // console.log(fileObj)
  next()
})



exports.validateFilesByName = (fieldNames = [], mimetype = 'image') =>
  AsyncHandler(async function (req, res, next) {
    req.fieldNames = fieldNames
    if (!req.files && req.method === 'PUT') {
      return next()
    }
    console.log(req.files,'files')
    const isReq = fieldNames.find((field) => field.required)

    if (isReq && (!req.files || !req.files[isReq.name])) {
      return next(
        new ErrorResponse(`Please Upload a file of ${isReq.name}.`, 400)
      )
    }
    const isSingle = fieldNames.find((field) => {
      if (req.files) {
        const file = req.files[field.name]
        return !field.multi && file instanceof Array
      } else return false
    })
    // Make sure the if file is single require
    if (isSingle) {
      return next(
        new ErrorResponse(`Please Upload one file of ${isSingle.name}.`, 400)
      )
    }
    const docType = ['pdf', 'doc', 'docx']

    // console.log(file)
    // Make sure the file is a photo

    const isImg = fieldNames.find((field) => {
      if (req.files && req.files[field.name]) {
        const file = req.files[field.name]
        if (file instanceof Array) {
          return (
            file &&
            file
              .map((f) => {
                console.log(f,'filess')
                const type = (
                  f.name.slice(f.name.lastIndexOf('.') + 1) || ''
                ).toLowerCase()
                return f.mimetype.startsWith(mimetype) || docType.includes(type)
              })
              .includes(false)
          )
        } else {
          const type = (
            file.name.slice(file.name.lastIndexOf('.') + 1) || ''
          ).toLowerCase()
          if (file.mimetype.startsWith(mimetype))
            return !file.mimetype.startsWith(mimetype)
          else return !docType.includes(type)
        }
      } else return false
    })

    // Make sure the file is a photo
    if (isImg) {
      return next(
        new ErrorResponse(`Please Upload an ${mimetype} or pdf file.`, 400)
      )
    }
    const fileSize = fieldNames.find((field) => {
      if (req.files) {
        const file = req.files[field.name]
        if (file instanceof Array)
          return (
            file &&
            file
              .map((f) => f.size < process.env.MAX_FILE_UPLOAD)
              .includes(false)
          )
        else {
          return file && file.size > process.env.MAX_FILE_UPLOAD
        }
      } else return false
    })

    // CHeck file size
    if (fileSize) {
      return next(
        new ErrorResponse(
          `Please Upload an ${mimetype} less than. ${process.env.MAX_FILE_UPLOAD}`,
          400
        )
      )
    }
    next()
  })