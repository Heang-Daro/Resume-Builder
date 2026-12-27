import { API_PATHS } from './apiUrl';
import { toast } from 'react-hot-toast';
import axiosInstance from './axiosInstance';

export const Resume = {
    Create: async (title) => {
        const promise = axiosInstance.post(API_PATHS.RESUME.CREATE, title);
        toast.promise(promise, {
            loading: "Creating...",
            success: "Created successfully",
            error: "Failed to create"
        });
        try {
            const response = await promise;
            return response.data;
        } catch (error) {
            console.log(error);
            return null;
        }
    },

    GetAll: async () => {
        const promise = axiosInstance.get(API_PATHS.RESUME.GET_ALL);
        toast.promise(promise, {
            loading: "Loading...",
            success: "Loaded successfully",
            error: "Failed to load data"
        });
        try {
            const response = await promise;
            return response.data;
        } catch (error) {
            console.log(error);
            return null;
        }
    },
    GetById: async (id) => {
        const promise = axiosInstance.get(API_PATHS.RESUME.GET_BY_ID(id));
        toast.promise(promise, {
            loading: "Loading...",
            success: "Loaded successfully",
            error: "Failed to load data"
        });
        try {
            const response = await promise;
            return response.data;
        } catch (error) {
            console.log(error);
            return null;
        }
    },

    DeleteById: async (id) => {
        const promise = axiosInstance.delete(API_PATHS.RESUME.DELETE_BY_ID(id));
        toast.promise(promise, {
            loading: "Deleting...",
            success: "Deleted successfully",
            error: "Failed to delete"
        });
        try {
            const response = await promise;
            return response.data;
        } catch (error) {
            console.log(error);
            return null;
        }
    },

    // NOTE: now accepts `data` — the previous version sent PUT with an empty body
    UpdateById: async (id, data) => {
        const promise = axiosInstance.put(API_PATHS.RESUME.UPDATE_BY_ID(id), data);
        toast.promise(promise, {
            loading: "Updating...",
            success: "Updated successfully",
            error: "Failed to update"
        });
        try {
            const response = await promise;
            return response.data;
        } catch (error) {
            console.log(error);
            return null;
        }
    },

    // NOTE: now accepts `imageData` (e.g. a FormData instance) — the previous
    // version sent POST with an empty body, so no image was ever uploaded
    UploadImageById: async (id, formData) => {
        const promise = axiosInstance.put(
            API_PATHS.RESUME.UPLOAD_IMAGE_BY_ID(id),
            formData
        );

        toast.promise(promise, {
            loading: "Uploading...",
            success: "Uploaded successfully",
            error: "Failed to upload",
        });

        try {
            const response = await promise;
            return response.data;
        } catch (error) {
            console.log(error);
            return null;
        }
    },

    ImportCv: async (formData) => {
        const promise = axiosInstance.post(API_PATHS.RESUME.IMPORT_CV, formData, {
            timeout: 45000,
        });

        toast.promise(promise, {
            loading: "Analyzing CV...",
            success: "CV imported! Review and click Save.",
            error: (err) => err?.response?.data?.message || "Failed to import CV",
        });

        try {
            const response = await promise;
            return response.data;
        } catch (error) {
            console.log(error);
            return null;
        }
    }
};