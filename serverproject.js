var express=require("express");
const cors = require('cors');
let mongoose=require("mongoose");
var UserRoute=require("./Routes/UserRoute");
var fileuploader=require("express-fileupload");
var app=express();
var DonorRoute=require("./Routes/DonorRoute");
var needyRoute=require("./Routes/NeedyRoute");
app.use(express.urlencoded(true));
app.use(fileuploader());
app.use(express.json());
app.use(cors());

 var dotenv=require('dotenv');
 dotenv.config();


 console.log(process.env.SEC_KEY);

app.listen(2006,()=>{
    console.log("server started at 2006");
})

let mondodbAtlasUrl="mongodb+srv://diyasingla2107:Diya12345*@cluster0.hji0oqh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
mongoose.connect(mondodbAtlasUrl)
  .then(() => {
    console.log("Connected");
  })
  .catch((err) => {
    console.log(err.message);
  });

app.use("/user",UserRoute)
app.use("/donor",DonorRoute)
app.use("/needy",needyRoute)


app.use("/",(req,resp)=>//home page of "user"
{
    resp.send("welcome");
})
