require("dotenv").config();
const express = require("express");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

// let Student = require("./students.json");

app.use(express.json());
// app.use( console.log("This is second most top middleware"))

console.log("Connection started")
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to:", mongoose.connection.name))
  .catch((e) => console.error("MongoDB connection error:", e.message));
    
  

const studentSchema = new mongoose.Schema({
    name: String,
    course: String,
    score: Number,
  })

const Student = mongoose.model("Student",studentSchema);


app.get("/students" , async(req, res)=>{
  const allData = await Student.find({});
  console.log("data from get route",allData)
  res.send(allData)  
})

app.post("/students", async(req, res)=>{
  const created = await Student.create(req.body);
  console.log(created);
})

app.delete("/students/:id", async(req, res)=>{
  const deletedDoc = await Student.findByIdAndDelete(req.params.id)
  console.log(deletedDoc)

})

app.put("students/:id", async(req,res)=>{
  console.log("Put req hit")
  const updatedDoc = await Student.findByIdAndUpdate(req.params.id, req.body,)
  console.log("updated the data",updatedDoc);
  res.send("Success")
})



app.get("/student", (req, res) => {
  res.json(Student);
});

// app.get("/student/:id", (req, res) => {
//   const myStudent = Student.find((s) => s.id == req.params.id);
//   res.json(myStudent || {});
// });

// app.post("/student", (req, res) => {
//   Student.push(req.body);
//   fs.writeFileSync(
//     path.join(__dirname, "students.json"),
//     JSON.stringify(Student, null, 2)
//   );
//   res.status(201).json(req.body);
// });

// app.put("/student/:id", (req, res) => {
//   const index = Student.findIndex((s) => s.id == req.params.id);
//   if (index === -1) return res.status(404).send("Student not found");

//   Student[index] = { ...Student[index], ...req.body };
//   fs.writeFileSync(
//     path.join(__dirname, "students.json"),
//     JSON.stringify(Student, null, 2)
//   );
//   res.json(Student[index]);
// });

// app.delete("/student/:id", (req, res) => {
//   Student = Student.filter((record) => record.id != req.params.id);
//   fs.writeFileSync(
//     path.join(__dirname, "students.json"),
//     JSON.stringify(Student, null, 2)
//   );
//   res.send("Deleted successfully");
// });

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
