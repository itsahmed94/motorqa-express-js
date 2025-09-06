const nodemailer = require('nodemailer')
const { google } = require('googleapis')

const sendEmail = ({email , ...options}) => {
  return new Promise(async (res, rej) => {
    try {
      const OAuth2 = google.auth.OAuth2
      const oauth2Client = new OAuth2(
        process.env.CLIENT_ID,
        process.env.CLIENT_SECRET,
        'https://developers.google.com/oauthplayground' // Redirect URL
      )
      oauth2Client.setCredentials({
        refresh_token: process.env.REFRESH_TOKEN,
      })
      const accessToken = await oauth2Client.getAccessToken()
      // console.log(accessToken)
      var transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          type: 'OAuth2',
          user: process.env.GMAIL_USER,
          clientId: process.env.CLIENT_ID,
          clientSecret: process.env.CLIENT_SECRET,
          refreshToken: process.env.REFRESH_TOKEN,
          accessToken: accessToken.token,
        },
        tls: {
          rejectUnauthorized: false,
        },
      })

      const mailOptions = {
        from: process.env.GMAIL_USER, // sender address
        to: email, // list of receivers
        ...options,
      }

      transporter.sendMail(mailOptions, function (err, info) {
        console.log(info, err)
        if (err) {
          rej(err)
        }
        res(info)
      })
    } catch (error) {
      console.log(error)
      rej(error)
    }
  })
}

module.exports = sendEmail

