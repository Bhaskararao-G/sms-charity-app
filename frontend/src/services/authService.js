import { BASE_URL } from "./api";



const apiServer = {
  Register: {
    url: `${BASE_URL}/register`,
    method: "POST",
  },

  Login: {
    url: `${BASE_URL}/login`,
    method: "POST",
  },

  ForgotPassword: {
    url: `${BASE_URL}/forgotpassword`,
    method: "POST",
  },
};

export default apiServer;
