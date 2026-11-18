
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/members`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const getMembers = async (params = {}) => {
  const response = await axios.get(API_URL, {
    ...getAuthConfig(),
    params,
  });

  return response.data;
};

export const createMember = async (memberData) => {
  const response = await axios.post(API_URL, memberData, getAuthConfig());

  return response.data;
};
export const updateMember = async (id, memberData) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    memberData,
    getAuthConfig()
  );

  return response.data;
};