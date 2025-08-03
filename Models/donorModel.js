var mongoose = require("mongoose");

var donorObj = {
   emailid: { type: String, required : true, index: true, unique: true },
    name:String,
    gender:String,
    age:Number,
    address: String,
    city: String,
    contactNumber: Number,
    qualification: String,
    occupation: String,
    profilePic: String,
    aadharCard:String,
   
}

var ver = {
    versionKey: false,  // to avoid __v field in table come by default
};

var schema = new mongoose.Schema(donorObj, ver);
var UsercolRefdonor = mongoose.model("collectiondonor", schema);

module.exports = UsercolRefdonor;