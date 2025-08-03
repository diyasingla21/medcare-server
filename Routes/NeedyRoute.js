var express=require("express");
var obj=require("../Controllers/NeedyController");
var validateObj=require("../config/validate");


var appRouter=express.Router();
appRouter.post("/fetch",validateObj.validateTokenn2,obj.fetchNeedy);
appRouter.post("/upload-front",obj.uploadFront);
appRouter.post("/upload-back",obj.uploadBack);
appRouter.post("/save",validateObj.validateTokenn2,obj.saveNeedy);
appRouter.post("/find-meds",validateObj.validateTokenn2,obj.findmed);
appRouter.post("/details",obj.donordetail);
appRouter.post("/find-equip",validateObj.validateTokenn2,obj.findequip);
//appRouter.post("/details",obj.donoredetail);


module.exports=appRouter;