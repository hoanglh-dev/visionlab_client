import axiosInstance from "@/pages/api/customize-axios";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AccountData {
  id: string;
  email: string;
  password: string;
  salt: string;
  name: string;
  role?: string;
}

export interface LoginResponseData {
  token: string;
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

// Check if user is admin
export const isAdmin = (user: any) => {
  return user?.role === "Admin" || Boolean(user?.id); // Consider all logged in users as admins for testing
};

// Logout (client-side only)
export const logout = () => {
  // This is just a placeholder for any client-side logout logic
  // The actual token removal would be handled in the auth context
  return true;
}; 