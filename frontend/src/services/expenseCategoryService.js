import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/expense-categories`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

// Get all expense categories
// Get expense categories with search, filter and pagination
export const getExpenseCategories = async (params = {}) => {
  const response = await axios.get(API_URL, {
    ...getAuthConfig(),
    params,
  });

  return response.data;
};

// Create expense category
export const createExpenseCategory = async (categoryData) => {
  const response = await axios.post(
    API_URL,
    categoryData,
    getAuthConfig()
  );
  return response.data;
};

// Get single expense category
export const getExpenseCategoryById = async (id) => {
  const response = await axios.get(
    `${API_URL}/${id}`,
    getAuthConfig()
  );
  return response.data;
};

// Update expense category
export const updateExpenseCategory = async (id, categoryData) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    categoryData,
    getAuthConfig()
  );
  return response.data;
};

// Delete expense category
export const deleteExpenseCategory = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`,
    getAuthConfig()
  );
  return response.data;
};

// Archive expense category
export const archiveExpenseCategory = async (id) => {
  const response = await axios.patch(
    `${API_URL}/${id}/archive`,
    {},
    getAuthConfig()
  );
  return response.data;
};

// Activate expense category
export const activateExpenseCategory = async (id) => {
  const response = await axios.patch(
    `${API_URL}/${id}/activate`,
    {},
    getAuthConfig()
  );
  return response.data;
};