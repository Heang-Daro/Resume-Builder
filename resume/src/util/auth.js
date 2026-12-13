import axiosInstance from "./axiosInstance";
import { API_PATHS } from "./apiUrl";

export const Auth = {
  Register: async (prop) => {
    try {
      const response = await axiosInstance.post(
        API_PATHS.AUTH.REGISTER,
        prop
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  Login: async (prop) => {
    try {
      const response = await axiosInstance.post(
        API_PATHS.AUTH.LOGIN,
        prop
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  GetMine: async () => {
    try {
      const response = await axiosInstance.get(
        API_PATHS.AUTH.GET_MINE
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};