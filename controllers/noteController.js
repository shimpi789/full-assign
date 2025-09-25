import Note from "../models/Note.js";
import Tenant from "../models/Tenant.js";

// Create a new note
export const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const tenant = await Tenant.findById(req.user.tenant);

    if (!tenant) return res.status(404).json({ error: "Tenant not found" });

    // Subscription limit check for Free plan
    if (tenant.plan === "FREE") {
      const noteCount = await Note.countDocuments({ tenant: tenant._id });
      if (noteCount >= 3) {
        return res.status(403).json({ error: "Free plan limit reached. Upgrade to Pro." });
      }
    }

    const note = await Note.create({
      title,
      content,
      tenant: tenant._id,
      createdBy: req.user._id
    });

    res.status(201).json(note);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create note" });
  }
};

// Get all notes for tenant
export const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ tenant: req.user.tenant }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
};

// Get single note by ID with tenant isolation
export const getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, tenant: req.user.tenant });

    if (!note) return res.status(404).json({ error: "Note not found" });

    res.json(note);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch note" });
  }
};

// Update a note (only creator or admin)
export const updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const note = await Note.findOne({ _id: req.params.id, tenant: req.user.tenant });

    if (!note) return res.status(404).json({ error: "Note not found" });

    if (req.user.role !== "ADMIN" && note.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Not authorized" });
    }

    note.title = title || note.title;
    note.content = content || note.content;
    await note.save();

    res.json(note);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update note" });
  }
};

// Delete a note (only creator or admin)
export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, tenant: req.user.tenant });

    if (!note) return res.status(404).json({ error: "Note not found" });

    if (req.user.role !== "ADMIN" && note.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await note.remove();
    res.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete note" });
  }
};
