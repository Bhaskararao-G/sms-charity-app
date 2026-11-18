
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/organizations`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

// Get all organizations
export const getOrganizations = async () => {
  const response = await axios.get(`${API_URL}/get`, getAuthConfig());
  return response.data;
};

// Get organization by ID
export const getOrganizationById = async (id) => {
  const response = await axios.get(
    `${API_URL}/get/${id}`,
    getAuthConfig()
  );
  return response.data;
};

// Create organization
export const createOrganization = async (organizationData) => {
  const response = await axios.post(
    `${API_URL}/create`,
    organizationData,
    getAuthConfig()
  );
  return response.data;
};

// Update organization
export const updateOrganization = async (id, organizationData) => {
  const response = await axios.put(
    `${API_URL}/update/${id}`,
    organizationData,
    getAuthConfig()
  );
  return response.data;
};

// Archive organization
export const archiveOrganization = async (id) => {
  const response = await axios.patch(
    `${API_URL}/archive/${id}`,
    {},
    getAuthConfig()
  );
  return response.data;
};

// Activate organization
export const activateOrganization = async (id) => {
  const response = await axios.patch(
    `${API_URL}/activate/${id}`,
    {},
    getAuthConfig()
  );
  return response.data;
};
