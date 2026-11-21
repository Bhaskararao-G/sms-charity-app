
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/program-activities`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const getProgramActivities = async (programId) => {
  const response = await axios.get(`${API_URL}/${programId}`, getAuthConfig());
  return response.data;
};

export const getActivityById = async (activityId) => {
  const response = await axios.get(`${API_URL}/details/${activityId}`, getAuthConfig());
  return response.data;
};
