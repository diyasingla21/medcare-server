var UsercolRef = require("../Models/userModel");
const nodemailer = require("nodemailer");
var path = require("path");
var cloudinary = require("cloudinary").v2;
//var UsercolRefdonor = require("../Models/donorModel");
var jwt=require("jsonwebtoken");


cloudinary.config({
  cloud_name: 'dnzhmghz5',
  api_key: '314982288595713',
  api_secret: 'zImf6towEGxdxvU8clQjp7NJPeU'
});


async function doSignup(req, resp) {
  console.log(req.body)
  var userCol = new UsercolRef(req.body);

  userCol.save().then((docu) => {
    resp.json({ status: true, msg: "Account created successfuly! Welcome to MedCare", obj: docu });
  }).catch((err) => {
    resp.json({ status: false, msg: err.message });
  })
}


async function sendPasswordEmail(req, resp) {
  const email = req.body.email;

  try {
    const user = await UsercolRef.findOne({ email });

    if (!user) {
      return resp.status(404).json({ status: false, msg: "User not found" });
    }

    // Configure the email transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "kkashishggarg123@gmail.com",
        pass: "rsahzzprbrycnlts",
      },
    });

    const mailOptions = {
      from: "kkashishggarg123@gmail.com",
      to: email,
      subject: "Your MedCare Account Password",
      text: `Hi,Your MedCare account password is: ${user.password}`,
    };

    await transporter.sendMail(mailOptions);
    resp.json({ status: true, msg: "Password has been sent to your email." });
  } catch (err) {
    console.error(err);
    resp.status(500).json({ status: false, msg: "Server error while sending email" });
  }
}


function doLogin(req, resp) {
  UsercolRef.findOne({ email: req.body.email, password: req.body.password })
    .then((docu) => {
      if (docu != null) {
        let jtoken = jwt.sign({ uid: req.body.uid }, process.env.SEC_KEY, { expiresIn: "1h" });
        resp.json({ status: true, msg: docu.userType + "-Welcome back to MedCare!", obj: docu,token:jtoken,userType: docu.userType });
      }
      else
        resp.json({ status: false, msg: "Invalid Id and Password Found" });
    })
    .catch((err) => {
      return resp.json({ status: false, msg: err.message });
    });
}


function getLoggedInUser(req, res) {
  // req.user is set in validateTokenn2 middleware
  res.json({ email: req.user.email });
}





module.exports = { doSignup,getLoggedInUser,doLogin, sendPasswordEmail}