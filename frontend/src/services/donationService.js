
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/donations`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

// Get donations with search, filters and pagination
export const getDonations = async (params = {}) => {
  const response = await axios.get(API_URL, {
    ...getAuthConfig(),
    params,
  });

  return response.data;
};

// Create donation
export const createDonation = async (donationData) => {
  const response = await axios.post(
    API_URL,
    donationData,
    getAuthConfig()
  );

  return response.data;
};

// Get single donation
export const getDonationById = async (id) => {
  const response = await axios.get(
    `${API_URL}/${id}`,
    getAuthConfig()
  );

  return response.data;
};

// Update donation
export const updateDonation = async (id, donationData) => {
  const response = await axios.patch(
    `${API_URL}/${id}`,
    donationData,
    getAuthConfig()
  );

  return response.data;
};

// Archive donation
export const archiveDonation = async (id) => {
  const response = await axios.patch(
    `${API_URL}/archive/${id}`,
    {},
    getAuthConfig()
  );

  return response.data;
};

// Activate donation
export const activateDonation = async (id) => {
  const response = await axios.patch(
    `${API_URL}/activate/${id}`,
    {},
    getAuthConfig()
  );

  return response.data;
};
// Download donation receipt
export const downloadDonationReceipt = async (receiptNumber) => {
  const response = await axios.get(
    `${API_URL}/receipt/${receiptNumber}/download`,
    {
      ...getAuthConfig(),
      responseType: "blob",
    }
  );

  return response.data;
};
