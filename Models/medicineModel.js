var mongoose = require("mongoose");

var medObj = {
    email: { type: String},
    medicineName: String,
    company: String,
    expiryDate: Date,
    quantity: Number,
    packagingType: String,
    otherInfo: String,
}

var ver = {
    versionKey: false, // to avoid __v field in table come by default
};

var schema = new mongoose.Schema(medObj, ver);
var UsercolRefmed = mongoose.model("medicine", schema);

module.exports = UsercolRefmed;