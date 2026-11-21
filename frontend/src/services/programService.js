
import axios from "axios";
import { BASE_URL } from "./api";

const API_URL = `${BASE_URL}/programs`;

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  },
});

export const getPrograms = async (params = {}) => {
  const response = await axios.get(`${API_URL}/get`, {
    ...getAuthConfig(),
    params,
  });
  return response.data;
};

export const getProgramById = async (programId) => {
  const response = await axios.get(
    `${API_URL}/get/${programId}`,
    getAuthConfig()
  );
  return response.data;
};

export const getProgramWorkflow = async (programId) => {
  const response = await axios.get(`${API_URL}/workflow/${programId}`, getAuthConfig());
  return response.data;
};

const mediaCaptions = (files) => files.map(({ title, description }) => ({ title, description }));

export const saveProgramSetup = async (programId, input, files) => {
  const url = programId ? `${API_URL}/workflow/${programId}` : `${API_URL}/create`;
  const form = new FormData();
  form.append("payload", JSON.stringify({ ...input, mediaCaptions: mediaCaptions(files) }));
  for (const { file } of files) form.append("files", file);
  const response = await axios[programId ? "put" : "post"](url, form, getAuthConfig());
  return response.data;
};

export const runProgramAction = async (programId, action, input) => {
  const response = await axios.post(`${API_URL}/workflow/${programId}/${action}`, input, getAuthConfig());
  return response.data;
};

export const getWorkflowMedia = async (programId, mediaId, signal) => {
  const response = await axios.get(`${API_URL}/workflow/${programId}/media/${mediaId}`, {
    ...getAuthConfig(),
    responseType: "blob",
    signal,
  });
  return response.data;
};

export const uploadProgramMedia = async (programId, files, expectedRevision) => {
  const form = new FormData();
  form.append("expectedRevision", expectedRevision);
  form.append("mediaCaptions", JSON.stringify(mediaCaptions(files)));
  for (const { file } of files) form.append("files", file);
  const response = await axios.post(`${API_URL}/workflow/${programId}/media`, form, getAuthConfig());
  return response.data;
};

export const updateProgram = async (programId, programData) => {
  const response = await axios.put(
    `${API_URL}/update/${programId}`,
    programData,
    getAuthConfig()
  );
  return response.data;
};

export const archiveProgram = async (programId) => {
  const response = await axios.patch(
    `${API_URL}/archive/${programId}`,
    {},
    getAuthConfig()
  );
  return response.data;
};

export const restoreProgram = async (programId) => {
  const response = await axios.patch(
    `${API_URL}/restore/${programId}`,
    {},
    getAuthConfig()
  );
  return response.data;
};
