
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/programs`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const getPrograms = async (params = {}) => {
  const response = await axios.get(`${API_URL}/get`, {
    ...getAuthConfig(),
    params,
  });
  return response.data;
};

export const createProgram = async (programData) => {
  const response = await axios.post(
    `${API_URL}/create`,
    programData,
    getAuthConfig()
  );
  return response.data;
};

export const getProgramById = async (programId) => {
  const response = await axios.get(
    `${API_URL}/get/${programId}`,
    getAuthConfig()
  );
  return response.data;
};

export const updateProgram = async (programId, programData) => {
  const response = await axios.put(
    `${API_URL}/update/${programId}`,
    programData,
    getAuthConfig()
  );
  return response.data;
};

export const archiveProgram = async (programId) => {
  const response = await axios.patch(
    `${API_URL}/archive/${programId}`,
    {},
    getAuthConfig()
  );
  return response.data;
};

export const restoreProgram = async (programId) => {
  const response = await axios.patch(
    `${API_URL}/restore/${programId}`,
    {},
    getAuthConfig()
  );
  return response.data;
};
