var mongoose = require("mongoose");

var nedpObj = {
    emailid: { type: String, required : true, index: true, unique: true},
    contact:Number,
    name: String,
    dob: Date,
    gender: String,
    address: String,
    frontadharurl:String,
    backadharurl: String,
}

var ver = {
    versionKey: false, 
};

var schema = new mongoose.Schema(nedpObj, ver);
var NeedyColRefWpic = mongoose.model("needyprofile", schema);

module.exports = NeedyColRefWpic;