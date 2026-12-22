import axiosInstance from "@/pages/api/customize-axios";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AccountData {
  id: string;
  email: string;
  name: string;
  role?: string;
}

export interface LoginResponseData {
  account: AccountData;
}

export interface ApiResponse<T = any> {
  isSuccess: boolean;
  code: number;
  data: T;
  responseFailed: any;
  message: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

// Login function
export const login = async (credentials: LoginRequest): Promise<ApiResponse<LoginResponseData>> => {
  const response = await axiosInstance.post("/account/login", credentials);
  return response.data;
};

// Register function
export const register = async (userData: RegisterRequest): Promise<ApiResponse<LoginResponseData>> => {
  const response = await axiosInstance.post("/account/register", userData);
  return response.data;
};

// Current session (the API reads the HttpOnly cookie)
export const me = async (): Promise<ApiResponse<AccountData>> => {
  const response = await axiosInstance.get("/account/me");
  return response.data;
};

// Clear the session cookie
export const logout = async (): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.post("/account/logout");
  return response.data;
};

// Check if user is admin
export const isAdmin = (user: any) => {
  return user?.role === "Admin";
}; 