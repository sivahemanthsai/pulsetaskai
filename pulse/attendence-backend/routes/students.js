const express = require("express");
const store = require("../services/store");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// List all students (Faculty only)
router.get("/", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const students = await store.listStudents();
    res.json(students);
  } catch (err) {
    console.error("List students failed:", err);
    res.status(500).json({ error: err.message || "Failed to list students" });
  }
});

// Update student details (Faculty only)
router.put("/:id", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const updated = await store.updateStudentByFaculty(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Student not found." });
    res.json({ message: "Student updated successfully", student: updated });
  } catch (err) {
    console.error("Update student failed:", err);
    res.status(400).json({ error: err.message || "Failed to update student" });
  }
});

// Remove student (Faculty only)
router.delete("/:id", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const ok = await store.deleteStudent(req.params.id);
    if (!ok) return res.status(404).json({ error: "Student not found." });
    res.json({ message: "Student removed successfully" });
  } catch (err) {
    console.error("Delete student failed:", err);
    res.status(500).json({ error: err.message || "Failed to remove student" });
  }
});

module.exports = router;
