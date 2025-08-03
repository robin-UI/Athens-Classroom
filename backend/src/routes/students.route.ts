import express from "express";
import { DatabaseService } from "../services/database.service";
import { CreateStudentRequest } from "../types/student.types";
const route = express.Router();

// Fetch all Student's ⬇️⬇️⬇️
route.get("/", async (req, res) => {
  try {
    const { search } = req.query;
    let students;

    if (search) {
      students = await DatabaseService.searchStudents(search as string);
    } else {
      students = await DatabaseService.getAllStudents();
    }

    res.json({ students });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ error: error.message });
    } else {
      res.status(500).json({ error: "An unknown error occurred." });
    }
  }
});

// Fetch Single student ⬇️⬇️⬇️
route.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const student = await DatabaseService.getStudentById(id);

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const enrollments = await DatabaseService.getStudentEnrollments(id);
    const fees = await DatabaseService.getStudentFees(id);

    res.json({ student, enrollments, fees });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ error: error.message });
    } else {
      res.status(500).json({ error: "An unknown error occurred." });
    }
  }
});

// Create Student ⬇️⬇️⬇️
route.post("/", async (req, res) => {
  try {
    const res_std:CreateStudentRequest = req.body;
    const student = await DatabaseService.createStudent(res_std);
    console.log(student);
    
    // res.status(201).json({ student });
    res.status(201).json({ res_std });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message, mainError: error });
    } else {
      res.status(400).json({ error: "An unknown error occurred." });
    }
  }
});

// Update Student ⬇️⬇️⬇️
route.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const student = await DatabaseService.updateStudent(id, req.body);
    res.json({ student });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "An unknown error occurred." });
    }
  }
});

// Delete Student ⬇️⬇️⬇️
route.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const deleted = await DatabaseService.deleteStudent(id);

    if (!deleted) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "An unknown error occurred." });
    }
  }
});

export default route;
