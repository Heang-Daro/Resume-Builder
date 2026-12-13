const configuredApiUrl = import.meta.env.VITE_API_URL;

// Docker supplies an empty value so requests stay on the public HTTPS origin
// and Nginx can forward them to the backend. Running Vite outside Docker keeps
// the existing localhost backend default.
export const BASE_URL = configuredApiUrl ?? "http://localhost:4001";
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
  },
};
