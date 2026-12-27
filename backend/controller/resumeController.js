import Resume from '../model/resumeModel.js'
import fs from 'fs'
import path from 'path'
import { sendActivityNotification } from '../service/chatInLoveBotService.js'
import { parseUploadedCvBuffer } from '../service/resumeAiCoachService.js'

const notifyActivity = (activity) => {
    void sendActivityNotification(activity).catch((error) => {
        console.error(`ChatInLove activity notification failed: ${error.message}`)
    })
}

export const createResume = async (req, res) => {
    /* #swagger.security = [{ "bearerAuth": [] }] */
    try {
        const { title } = req.body
        const defaultResumeData = {
            profileInfo: {
                profilePreviewUrl: '',
                fullName: '',
                designation: '',
                summary: ''
            },
            contactInfor: {
                email: '', phone: '', location: '',
                linkedin: '', github: '', website: '',
            },
            workExsperiences: [{ company: '', role: '', startDate: '', endDate: '', description: '' }],
            education:        [{ startDate: '', endDate: '', desctiption: '' }],
            skills:           [{ name: '', progress: 0 }],
            projects:         [{ title: '', description: '', github: '', liveDemo: '' }],
            certifications:   [{ title: '', issuer: '', year: '' }],
            languages:        [{ name: '', progress: 0 }],
            interests:        ['']
        }

        const newResume = await Resume.create({
            userId: req.user._id,
            title,
            ...defaultResumeData,
        })
        res.status(201).json(newResume)
        notifyActivity({
            event: 'resume_created',
            username: req.user.username,
            resumeTitle: newResume.title,
        })
    } catch (error) {
        res.status(500).json({ message: 'Fail to create resume', error: error.message })
    }
}

export const getUserResumes = async (req, res) => {
    /* #swagger.security = [{ "bearerAuth": [] }] */
    try {
        // ✅ Fixed: findOne → find  (findOne returns one object, find returns array)
        const resumes = await Resume.find({ userId: req.user._id }).sort({ updatedAt: -1 })
        res.json(resumes)
    } catch (error) {
        res.status(500).json({ message: 'Fail to fetch resumes', error: error.message })
    }
}

export const updateResume = async (req, res) => {
    /* #swagger.security = [{ "bearerAuth": [] }] */
    try {
        if (!req.params.id || !req.user._id) {
            return res.status(401).json({ message: 'Unauthorized' })
        }
        const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id })
        if (!resume) return res.status(404).json({ message: 'Resume not found' })

        Object.assign(resume, req.body)
        const saved = await resume.save()
        res.json(saved)
    } catch (error) {
        res.status(500).json({ message: 'Fail to update resume', error: error.message })
    }
}

export const getResume = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id)
        if (!resume) return res.status(404).json({ message: 'Resume not found' })
        res.json(resume)
    } catch (error) {
        res.status(500).json({ message: 'Fail to fetch resume', error: error.message })
    }
}

export const deleteResume = async (req, res) => {
    /* #swagger.security = [{ "bearerAuth": [] }] */
    try {
        if (!req.params.id || !req.user._id) {
            return res.status(401).json({ message: 'Unauthorized' })
        }
        const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id })
        if (!resume) return res.status(404).json({ message: 'Resume not found' })

        const uploadFolder = path.join(process.cwd(), 'uploads')

        // ✅ Fixed: resume.thumbnaiLink (was resume, thumbnaiLink — comma typo)
        if (resume.thumbnaiLink) {
            const oldThumbnail = path.join(uploadFolder, path.basename(resume.thumbnaiLink))
            if (fs.existsSync(oldThumbnail)) fs.unlinkSync(oldThumbnail)
        }

        if (resume.profileInfo?.profilePreviewUrl) {
            const oldProfile = path.join(uploadFolder, path.basename(resume.profileInfo.profilePreviewUrl))
            if (fs.existsSync(oldProfile)) fs.unlinkSync(oldProfile)
        }

        await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
        res.json({ message: 'Resume deleted successfully' })
    } catch (error) {
        // ✅ Fixed: was 404, should be 500 for server errors
        res.status(500).json({ message: 'Fail to delete resume', error: error.message })
    }
}

export const importCvToDraft = async (req, res) => {
    try {
        if (!req.file || !req.file.buffer) {
            return res.status(400).json({ message: 'Please upload a PDF, image, text, or JSON CV file' })
        }
        const parsedResume = await parseUploadedCvBuffer({
            buffer: req.file.buffer,
            mimeType: req.file.mimetype,
            fileName: req.file.originalname,
        })
        return res.status(200).json({ parsedResume })
    } catch (error) {
        console.error('CV import error:', error)
        return res.status(500).json({ message: error.message || 'Failed to import CV' })
    }
}
