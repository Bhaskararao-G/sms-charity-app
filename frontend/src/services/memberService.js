
import axios from "axios";

const API_URL = "http://localhost:5000/api/members";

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
