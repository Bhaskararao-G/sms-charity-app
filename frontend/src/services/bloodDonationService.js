
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/blood-donations`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const getBloodDonations = async (params = {}) => {
  const response = await axios.get(API_URL, {
    ...getAuthConfig(),
    params,
  });
  return response.data;
};

export const getBloodDonationById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`, getAuthConfig());
  return response.data;
};

export const createBloodDonation = async (donationData) => {
  const response = await axios.post(API_URL, donationData, getAuthConfig());
  return response.data;
};

export const updateBloodDonation = async (id, donationData) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    donationData,
    getAuthConfig()
  );
  return response.data;
};

export const deleteBloodDonation = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`, getAuthConfig());
  return response.data;
};

export const archiveBloodDonation = async (id) => {
  const response = await axios.patch(
    `${API_URL}/${id}/archive`,
    {},
    getAuthConfig()
  );
  return response.data;
};

export const activateBloodDonation = async (id) => {
  const response = await axios.patch(
    `${API_URL}/${id}/activate`,
    {},
    getAuthConfig()
  );
  return response.data;
};
