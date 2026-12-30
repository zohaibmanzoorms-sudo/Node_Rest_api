require("dotenv").config();
const express = require("express");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const app = express();
const PORT = 3000;
const cors = require('cors');

// let Student = require("./students.json");

app.use(cors());
app.use(express.json());
// app.use( console.log("This is second most top middleware"))

console.log("Connection started")
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to:", mongoose.connection.name))
  .catch((e) => console.error("MongoDB connection error:", e.message));
    

const studentSchema = new mongoose.Schema({
    name: 
    {
      type:String,
      required: true,
      minlength: 3,
      maxlength: 30
    },
    course:
    {
      enum:["ADSE","HDSE","CPISM","DISM","ACCP-AI","ACCP-AI+"],
      default: "ACCP-AI+",
      type:String,
      // required: true
    },
    score: Number,
    email: {
      type: String,
      unique: true,
      required:true,
      minlength:8,
      maxlength:40
    }
  })

const Student = mongoose.model("Student",studentSchema);

const userSchema = new mongoose.Schema({
  name:{
    type: String,
    required: true
  },
  email:{
    type: String,
    unique: true,
    required:true
  },
  password: {
    required: true,
    type: String
  }
})

const User = mongoose.model("User", userSchema)

app.post("/register", async(req, res)=>{
  let {name, email, password} = req.body;
  const hashPwd = await bcrypt.hash( password, 10)

  let newUser = await User.create({
    name,
    email, 
    password: hashPwd 
  });
  console.log("The user data registered on DB",newUser)

  email = newUser.email;
  console.log("that user email on DB is :",email )
  let response = await User.find({email})
  if (!response){
    return res.send("DB Error")
  }
  console.log("the data to be find on DB ",await response)
   userdata = {id:response.id  ,email :response.email, name: response.name}
  const token = jwt.sign(
  userdata,process.env.JWT_SECRET_KEY
)
  res.send(`201, ok, user created successfully ${token}`)

})

app.post("/login",async(req, res)=>{
  const {email, password } = req.body;
  //Finding and checking Email
  let response = await User.findOne({email})
  //if no email found
  if (!response){
      return res.send("User not found!")
  }
  //if email found
  console.log("The response is :",response)
  //matching password
  let isMatch= await bcrypt.compare(password,response.password)
  //if password is matched
  if(!isMatch){
    return res.send("Invalid password")
  }
  userdata = {id:response.id  ,email :response.email, name: response.name}
const token = jwt.sign(
  userdata,process.env.JWT_SECRET_KEY
)


  console.log("the user data to be sent to front end is :",userdata)
  res.send(token)

})

app.get("/students" , async(req, res)=>{
  const allData = await Student.find({});
  console.log("data from get route",allData)
  res.send(allData)  
})

app.post("/students", async(req, res)=>{
  const created = await Student.create(req.body);
  console.log(created);
  res.send("200 ok")
})

app.delete("/students/:id", async(req, res)=>{
  const deletedDoc = await Student.findByIdAndDelete(req.params.id)
  console.log(deletedDoc)
  res.send("ok, 200, deleted the document")

})

app.put("/students/:id", async(req,res)=>{
  console.log("Put req hit")
  const updatedDoc = await Student.findByIdAndUpdate(req.params.id, req.body,)
  console.log("updated the data",updatedDoc);
  res.send("Success")
})



app.get("/student", (req, res) => {
  res.json(Student);
});



app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
