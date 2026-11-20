
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/program-documents`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const uploadProgramDocument = async (formData) => {
  const response = await axios.post(`${API_URL}/upload`, formData, getAuthConfig());
  return response.data;
};

export const getProgramDocuments = async (programId) => {
  const response = await axios.get(`${API_URL}/${programId}`, getAuthConfig());
  return response.data;
};

export const getProgramDocumentById = async (documentId) => {
  const response = await axios.get(`${API_URL}/details/${documentId}`, getAuthConfig());
  return response.data;
};

export const updateProgramDocument = async (documentId, data) => {
  const response = await axios.put(`${API_URL}/update/${documentId}`, data, getAuthConfig());
  return response.data;
};

export const archiveProgramDocument = async (documentId) => {
  const response = await axios.patch(`${API_URL}/archive/${documentId}`, {}, getAuthConfig());
  return response.data;
};

export const restoreProgramDocument = async (documentId) => {
  const response = await axios.patch(`${API_URL}/restore/${documentId}`, {}, getAuthConfig());
  return response.data;
};
