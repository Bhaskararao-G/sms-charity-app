
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/donation-allocations`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const createAllocation = async (data) => {
  const response = await axios.post(`${API_URL}/create`, data, getAuthConfig());
  return response.data;
};

export const getProgramAllocations = async (programId) => {
  const response = await axios.get(`${API_URL}/program/${programId}`, getAuthConfig());
  return response.data;
};

export const getAllocationById = async (allocationId) => {
  const response = await axios.get(`${API_URL}/details/${allocationId}`, getAuthConfig());
  return response.data;
};

export const updateAllocation = async (allocationId, data) => {
  const response = await axios.put(`${API_URL}/update/${allocationId}`, data, getAuthConfig());
  return response.data;
};

export const archiveAllocation = async (allocationId) => {
  const response = await axios.patch(`${API_URL}/archive/${allocationId}`, {}, getAuthConfig());
  return response.data;
};

export const restoreAllocation = async (allocationId) => {
  const response = await axios.patch(`${API_URL}/restore/${allocationId}`, {}, getAuthConfig());
  return response.data;
};
