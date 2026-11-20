
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/program-coordinators`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const assignCoordinator = async (data) => {
  const response = await axios.post(`${API_URL}/assign`, data, getAuthConfig());
  return response.data;
};

export const getProgramCoordinators = async (programId) => {
  const response = await axios.get(`${API_URL}/${programId}`, getAuthConfig());
  return response.data;
};

export const getCoordinatorAssignmentById = async (assignmentId) => {
  const response = await axios.get(`${API_URL}/details/${assignmentId}`, getAuthConfig());
  return response.data;
};

export const updateCoordinatorAssignment = async (assignmentId, data) => {
  const response = await axios.put(`${API_URL}/update/${assignmentId}`, data, getAuthConfig());
  return response.data;
};

export const updateCoordinatorStatus = async (assignmentId, data) => {
  const response = await axios.patch(`${API_URL}/status/${assignmentId}`, data, getAuthConfig());
  return response.data;
};
