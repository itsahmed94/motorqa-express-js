class ErrorResponse extends Error {
    constructor(message, statusCode, expire = false) {
      super(message);
      this.statusCode = statusCode;
      this.expire = expire;
    }
  }
  
  module.exports = ErrorResponse;