
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/expense-tracker`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

// Get expenses with search, filters and pagination
export const getExpenses = async (params = {}) => {
  const response = await axios.get(API_URL, {
    ...getAuthConfig(),
    params,
  });

  return response.data;
};

// Get single expense
export const getExpenseById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`, getAuthConfig());
  return response.data;
};

// Create manual expense
export const createExpense = async (expenseData) => {
  const response = await axios.post(API_URL, expenseData, getAuthConfig());
  return response.data;
};

// Update manual expense
export const updateExpense = async (id, expenseData) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    expenseData,
    getAuthConfig()
  );

  return response.data;
};

// Delete manual expense
export const deleteExpense = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`, getAuthConfig());
  return response.data;
};

// Archive manual expense
export const archiveExpense = async (id) => {
  const response = await axios.patch(
    `${API_URL}/${id}/archive`,
    {},
    getAuthConfig()
  );

  return response.data;
};

// Activate manual expense
export const activateExpense = async (id) => {
  const response = await axios.patch(
    `${API_URL}/${id}/activate`,
    {},
    getAuthConfig()
  );

  return response.data;
};
