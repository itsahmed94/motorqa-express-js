const path = require("path");
const express = require("express");
const cors = require("cors");
const { MongooseConnect } = require("./models/mongoose");
const app = express();
const http = require("http");
const bodyparser = require("body-parser");
const server = http.createServer(app);
const fileUpload = require('express-fileupload');
const { getChatRoomsByUser, readMessage, getMessagesByUser } = require("./controllers/chatroom");


// const msg = require('./models/message')
require("dotenv").config(); //config env
app.use(express.json()); // json parser
app.use(bodyparser.json());

// const corsOptions ={
//   origin:'*',
//   credentials:true,            //access-control-allow-credentials:true
//   optionSuccessStatus:200,
// }

// refresh access token when it expires
// this.oauth2Client.on("tokens", (tokens) => {
//   if (tokens.refresh_token) {
//     // store the new refresh_token value
//     // and update the existing credentials object
//     this.oauth2Client.setCredentials(tokens);

//     let envData = require("dotenv").config("../.env");
//     envData = envData.parsed;

//     process.env.REFRESH_TOKEN = tokens.refresh_token;

//     let updatedEnvData = Object.keys(envData)
//       .map((key) => `${key}=${process.env[key]}`)
//       .join("\n");
//     fs.writeFileSync(".env", updatedEnvData);

//     require("dotenv").config();
//   }
// });

// app.use(cors(corsOptions))
app.use(function (req, res, next) {
  res.header("Access-Control-Allow-Methods", "DELETE,PUT,POST,GET,PATCH"); // update to match the domain you will make the request from
  res.header("Access-Control-Allow-Origin", "*"); // update to match the domain you will make the request from
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization , Options"
    // '*'
  );
  next();
});

// File Uploading
app.use(fileUpload())

//setting view engine 'ejs'
app.set("view engine", "ejs");

//set static folder
// app.use(express.static(path.join(__dirname, "public")));
app.use("/public", express.static("public"));
app.use("/views", express.static("views"));
app.use("./public/uploads", express.static("uploads"));
app.use("./public/docs", express.static("docs"));


//using route
app.use("/", require("./routes/route"));

app.use((error, req, res, next) => {
  res.status(200).json({ error, success: false, message: error.message });
});

//socket setup
const io = require("socket.io")(server, {
  cors: {
    // origin: "https://",
    // origin: "http://localhost:3000",
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  },
  
});
// console.log(io, "io")

global.socket = io;
io.on("connection", (socket) => {
  
  console.log("a user connected", socket.id);

  // Listen for the event emitted from the client
  socket.on("chatRoom", async (data) => {
    let { user } = data;
    console.log("first Socket", data);
    const chats = await getChatRoomsByUser(user);
    io.emit(`chatRoom/${user._id}`, { data: chats });
  });

  socket.on("readMessage", async (data) => {
    console.log("second socket", data);
    const readCount = await readMessage(data);
    console.log(readCount, "readcounttt");
    io.emit(`readMessage/${data.userId}`, { data: readCount });
  });

  socket.on("getMessages", async (data) => {
    let mydata = data;
    console.log("third socket", data);
    const messages = await getMessagesByUser(mydata.chatroomId);
    io.emit(`getMessages/${mydata.user._id}`, { data: messages });
  });



});
const port = process.env.PORT || 3000;
server.listen(port, () => {
  MongooseConnect();
  console.log(`Example app listening at http://localhost:${port}`);
});
module.exports = server;
// Handle unhandled promise rejections
process.on("unhandledRejection", (err, promise) => {
  console.log(`Error: ${err.message}`);
  server.close((_) => process.exit(1));
});
