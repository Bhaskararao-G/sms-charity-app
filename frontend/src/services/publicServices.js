import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/api/public`;

const publicService = {
  getImpact: async () => {
    try {
      const response = await axios.get(
        `${API_URL}/impact`
      );

      return response.data;
    } catch (error) {
      console.error(
        "Get Public Impact Error:",
        error.response?.data || error.message
      );

      throw error;
    }
  },

   // GET ALL PUBLIC PROGRAMS
  getPrograms: async () => {
    try {
      const response = await axios.get(`${API_URL}/programs`);

     

      return response.data;
    } catch (error) {
      console.error(
        "Get Public Programs Error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  // GET ALL PUBLIC GALLERY IMAGES
  getGallery: async () => {
    try {
      const response = await axios.get(`${API_URL}/gallery`);


      return response.data;
    } catch (error) {
      console.error(
        "Get Public Gallery Error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

export default publicService;
