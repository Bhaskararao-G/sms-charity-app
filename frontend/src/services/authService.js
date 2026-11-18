import { BASE_URL } from "./api";



const apiServer = {
  Register: {
    url: `${BASE_URL}/auth/register`,
    method: "POST",
  },

  Login: {
    url: `${BASE_URL}/auth/login`,
    method: "POST",
  },

  ForgotPassword: {
    url: `${BASE_URL}/auth/forgotpassword`,
    method: "POST",
  },
};

export default apiServer;
