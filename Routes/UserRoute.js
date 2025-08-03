var express=require("express");
var obj=require("../Controllers/UserController");
var validateObj=require("../config/validate");

var appRouter=express.Router();
appRouter.post("/signup",obj.doSignup);
appRouter.post("/login",obj.doLogin);
appRouter.post("/forgot-password", obj.sendPasswordEmail);


module.exports=appRouter;