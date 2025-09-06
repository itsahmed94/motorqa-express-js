const ErrorResponse = require("./errorResponse");

const checkIsStringify = (value) =>
new Promise((res, rej) => {
  // checking categories is string or not
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
      res(value)
    } catch (err) {
      err.message = 'Kindly pass stringify array '
      err.statusCode = 400
      rej(err)
    }
  } else {
    rej(new ErrorResponse(`Kindly pass stringify array `, 400))
  }
})
exports.checkIsStringify = checkIsStringify