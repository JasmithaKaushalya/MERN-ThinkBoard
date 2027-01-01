import express from "express";
import mongoose from "mongoose";
import { createNote, deleteNote, getAllNotes, getNoteById, updateNote } from "../controllers/notesControllers.js";

const router = express.Router();

router.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: "Invalid note ID" });
  }
  next();
});

function validateNote(req, res, next) {
  const { title, content } = req.body || {};
  if (typeof title !== "string" || !title.trim() ||
      typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ message: "Title and content are required" });
  }
  next();
}

router.get("/", getAllNotes);

router.get("/:id", getNoteById);

router.post("/", validateNote, createNote);

router.put("/:id", validateNote, updateNote);

router.delete("/:id", deleteNote);

export default router;
