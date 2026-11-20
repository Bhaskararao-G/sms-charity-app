
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/program-activities`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const createActivity = async (data) => {
  const response = await axios.post(`${API_URL}/create`, data, getAuthConfig());
  return response.data;
};

export const getProgramActivities = async (programId) => {
  const response = await axios.get(`${API_URL}/${programId}`, getAuthConfig());
  return response.data;
};

export const getActivityById = async (activityId) => {
  const response = await axios.get(`${API_URL}/details/${activityId}`, getAuthConfig());
  return response.data;
};

export const updateActivity = async (activityId, data) => {
  const response = await axios.put(`${API_URL}/update/${activityId}`, data, getAuthConfig());
  return response.data;
};

export const archiveActivity = async (activityId) => {
  const response = await axios.patch(`${API_URL}/archive/${activityId}`, {}, getAuthConfig());
  return response.data;
};

export const restoreActivity = async (activityId) => {
  const response = await axios.patch(`${API_URL}/restore/${activityId}`, {}, getAuthConfig());
  return response.data;
};
