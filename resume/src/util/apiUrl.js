const configuredApiUrl = import.meta.env.VITE_API_URL;

// In production (Render serving frontend + backend from the same origin, or
// Docker/Nginx), default to same-origin ("") unless VITE_API_URL is explicitly
// set. In local Vite dev mode, keep the localhost backend default.
export const BASE_URL =
  configuredApiUrl !== undefined
    ? configuredApiUrl
    : import.meta.env.PROD
      ? ""
      : "http://localhost:4001";
// end piont route
export const API_PATHS = {
  AUTH: {
    REGISTER: "/api/auth/register",
    LOGIN: "/api/auth/login",
    GET_MINE: "/api/auth/me",
  },

  RESUME: {
    CREATE: "/api/resumes",
    GET_ALL: "/api/resumes",
    GET_BY_ID: (id) => `/api/resumes/${id}`,
    UPDATE_BY_ID: (id) => `/api/resumes/${id}`,
    DELETE_BY_ID: (id) => `/api/resumes/${id}`,
    UPLOAD_IMAGE_BY_ID: (id) => `/api/resumes/${id}/upload-image`,
    IMPORT_CV: "/api/resumes/import-cv",
  },
};
