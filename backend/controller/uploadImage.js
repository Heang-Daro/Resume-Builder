import fs from "fs";
import path from "path";
import Resume from "../model/resumeModel.js";
import upload from "../middleware/uploadMiddleware.js";

export const uploadResumeImage = (req, res) => {
  upload.fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "profileImage", maxCount: 1 },
  ])(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        message: "File upload failed",
        error: err.message,
      });
    }

    try {
      const resumeId = req.params.id;

      const resume = await Resume.findOne({
        _id: resumeId,
        userId: req.user._id,
      });

      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }

      const uploadFolder = path.join(process.cwd(), "uploads");
      const baseUrl = `${req.protocol}://${req.get("host")}`;

      const newThumbnail = req.files?.thumbnail?.[0];
      const newProfileImage = req.files?.profileImage?.[0];

      // ✅ thumbnail
      if (newThumbnail) {
        if (resume.thumbnailLink) {
          const oldThumbnail = path.join(
            uploadFolder,
            path.basename(resume.thumbnailLink)
          );

          if (fs.existsSync(oldThumbnail)) {
            fs.unlinkSync(oldThumbnail);
          }
        }

        resume.thumbnailLink = `${baseUrl}/uploads/${newThumbnail.filename}`;
      }

      // ✅ profile image
      if (newProfileImage) {
        if (resume.profileInfo?.profilePreviewUrl) {
          const oldProfile = path.join(
            uploadFolder,
            path.basename(resume.profileInfo.profilePreviewUrl)
          );

          if (fs.existsSync(oldProfile)) {
            fs.unlinkSync(oldProfile);
          }
        }

        if (!resume.profileInfo) {
          resume.profileInfo = {};
        }

        resume.profileInfo.profilePreviewUrl = `${baseUrl}/uploads/${newProfileImage.filename}`;
      }

      await resume.save();

      return res.status(200).json({
        message: "Image uploaded successfully",
        thumbnailLink: resume.thumbnailLink,
        profilePreviewUrl: resume.profileInfo?.profilePreviewUrl,
      });
    } catch (error) {
      console.error("Error uploading image:", error);

      return res.status(500).json({
        message: "Failed to upload image",
        error: error.message,
      });
    }
  });
};