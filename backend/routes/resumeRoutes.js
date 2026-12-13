import express from "express";
import {
  createResume,
  getUserResumes,
  updateResume,
  deleteResume,
  getResume,
} from "../controller/resumeController.js";

import { uploadResumeImage } from "../controller/uploadImage.js";
import { protect } from "../middleware/auth.js";

const resumeRouter = express.Router();

// Create resume
resumeRouter.post("/resumes", protect, createResume);

// Get all user resumes
resumeRouter.get("/resumes", protect, getUserResumes);

// Get single resume
resumeRouter.get("/resumes/:id", protect, getResume);

// Update resume
resumeRouter.put("/resumes/:id", protect, updateResume);

// Delete resume
resumeRouter.delete("/resumes/:id", protect, deleteResume);

// Upload image
resumeRouter.put("/resumes/:id/upload-image", protect, uploadResumeImage);

export default resumeRouter;