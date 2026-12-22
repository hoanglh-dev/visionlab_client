import axios from "axios";

const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://api.visionlab.ai.vn/api",
  withCredentials: true,
});
interface ErrorResponse {
  data?: any;
  status?: number;
  headers?: any;
}

// Add a response interceptor for handling errors
instance.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    const res: ErrorResponse = {};
    if (error.response) {
      res.data = error.response.data;
      res.status = error.response.status;
      res.headers = error.response.headers;
    }
    return res;
  }
);

export default instance;
