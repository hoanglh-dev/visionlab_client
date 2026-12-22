import axios from "axios";
import { API_BASE } from '@/lib/apiBase';

const instance = axios.create({
  baseURL: API_BASE,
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
