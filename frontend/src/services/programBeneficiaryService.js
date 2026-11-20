
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/program-beneficiaries`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const createBeneficiary = async (data) => {
  const response = await axios.post(`${API_URL}/create`, data, getAuthConfig());
  return response.data;
};

export const getAllBeneficiaries = async (params = {}) => {
  const response = await axios.get(`${API_URL}/get`, {
    ...getAuthConfig(),
    params,
  });
  return response.data;
};

export const getProgramBeneficiaries = async (programId) => {
  const response = await axios.get(`${API_URL}/${programId}`, getAuthConfig());
  return response.data;
};

export const getBeneficiaryById = async (beneficiaryId) => {
  const response = await axios.get(`${API_URL}/details/${beneficiaryId}`, getAuthConfig());
  return response.data;
};

export const updateBeneficiary = async (beneficiaryId, data) => {
  const response = await axios.put(`${API_URL}/update/${beneficiaryId}`, data, getAuthConfig());
  return response.data;
};

export const archiveBeneficiary = async (beneficiaryId) => {
  const response = await axios.patch(`${API_URL}/archive/${beneficiaryId}`, {}, getAuthConfig());
  return response.data;
};

export const restoreBeneficiary = async (beneficiaryId) => {
  const response = await axios.patch(`${API_URL}/restore/${beneficiaryId}`, {}, getAuthConfig());
  return response.data;
};

export const activateBeneficiary = async (beneficiaryId) => {
  const response = await axios.patch(`${API_URL}/activate/${beneficiaryId}`, {}, getAuthConfig());
  return response.data;
};

export const deactivateBeneficiary = async (beneficiaryId) => {
  const response = await axios.patch(`${API_URL}/deactivate/${beneficiaryId}`, {}, getAuthConfig());
  return response.data;
};
