const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/quizDB")
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => console.log(err));

// =======================
// Schemas
// =======================

const studentSchema = new mongoose.Schema({
  name: String,
  rollNo: String
});

const chapterSchema = new mongoose.Schema({
  chapterNo: Number,
  title: String
});

const questionSchema = new mongoose.Schema({
  chapterNo: Number,
  question: String,
  options: [String],
  answer: String
});

const Student = mongoose.model("Student", studentSchema, "students");
const Chapter = mongoose.model("Chapter", chapterSchema, "chapters");
const Question = mongoose.model("Question", questionSchema, "questions");


app.post("/save-student", async (req, res) => {
  try {
    const { name, rollNo } = req.body;

    if (!name || !rollNo) {
      return res.status(400).json({
        success: false,
        message: "Name and rollNo are required"
      });
    }

    const student = new Student({ name, rollNo });
    await student.save();

    res.json({
      success: true,
      message: "Student saved successfully",
      student
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get("/chapters", async (req, res) => {
  try {
    const chapters = await Chapter.find().sort({ chapterNo: 1 });
    res.json(chapters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/questions/:chapterNo", async (req, res) => {
  try {
    const chapterNo = parseInt(req.params.chapterNo);

    const questions = await Question.find({ chapterNo });

    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/quiz", async (req, res) => {
  try {
    const questions = await Question.find();
    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/quiz", async (req, res) => {
  try {
    const newQuestion = new Question(req.body);
    await newQuestion.save();
    res.json(newQuestion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/quiz/:id", async (req, res) => {
  try {
    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/quiz/:id", async (req, res) => {
  try {
    const updated = await Question.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000 🚀");
});