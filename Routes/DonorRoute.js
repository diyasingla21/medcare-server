var express=require("express");
var obj=require("../Controllers/DonorController");
var validateObj=require("../config/validate");

var appRouter=express.Router();

appRouter.post("/donorpsave",validateObj.validateTokenn2, obj.donorprofilesave);
appRouter.post("/donorpupdate",validateObj.validateTokenn2, obj.donorprofileupdate);
appRouter.post("/donorpsearch",validateObj.validateTokenn2,obj.donorprofilesearch);
appRouter.post("/availmed",validateObj.validateTokenn2,obj.savemedicine);
appRouter.post('/medicines',validateObj.validateTokenn2, obj.getMedicinesByEmail);
appRouter.post('/delmedicines',validateObj.validateTokenn2, obj.deletemedicine);
appRouter.post('/delequipments',validateObj.validateTokenn2, obj.delequip);
appRouter.post('/saveEquip',validateObj.validateTokenn2, obj.saveEquip);

module.exports=appRouter;