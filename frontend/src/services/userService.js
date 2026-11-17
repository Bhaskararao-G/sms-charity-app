
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/user`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const getUsers = async (params = {}) => {
  const response = await axios.get(API_URL, {
    ...getAuthConfig(),
    params,
  });

  return response.data;
};
// Archive Member
export const archiveUser = async (userId) => {
  const response = await axios.patch(
    `${API_URL}/${userId}/archive`,
    {},
    getAuthConfig()
  );
  return response.data;
};

// Retrieve / Activate Member
export const activateUser = async (userId) => {
  const response = await axios.patch(
    `${API_URL}/${userId}/activate`,
    {},
    getAuthConfig()
  );
  return response.data;
};