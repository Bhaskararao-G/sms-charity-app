
import axios from "axios";
import { BASE_URL } from "./api";

export const DASHBOARD_USES_MOCK_DATA = false;

export async function getDashboardStats({ dateFrom, dateTo } = {}) {
  const response = await axios.get(`${BASE_URL}/dashboard/stats`, {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("token")}`,
    },
    params: {
      ...(dateFrom && { dateFrom }),
      ...(dateTo && { dateTo }),
    },
  });

  return response.data;
}

export async function getDashboardActivities({ signal } = {}) {
  const response = await axios.get(`${BASE_URL}/dashboard/activities`, {
    headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
    signal,
  });
  return response.data.activities;
}
