import axiosInstance from "@/pages/api/customize-axios";

export interface NewsCategoryDto {
  id: string;
  name: string;
  description: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsCategoryCreateDto {
  name: string;
  slug: string;
  description?: string;
}

export interface NewsCategoryUpdateDto {
  name: string;
  description: string;
}

// Get all categories
export const getAllCategories = async () => {
  const response = await axiosInstance.get("/newscategory");
  return response.data;
};

// Get category by ID
export const getCategoryById = async (id: string) => {
  const response = await axiosInstance.get(`/newscategory/${id}`);
  return response.data;
};

// Get category by slug
export const getCategoryBySlug = async (slug: string) => {
  const response = await axiosInstance.get(`/newscategory/slug/${slug}`);
  return response.data;
};

// Get category by name
export const getCategoryByName = async (name: string) => {
  const response = await axiosInstance.get(`/newscategory/name/${name}`);
  return response.data;
};

// Create category
export const createCategory = async (categoryData: NewsCategoryCreateDto) => {
  const response = await axiosInstance.post("/newscategory", categoryData);
  return response.data;
};

// Update category
export const updateCategory = async (id: string, categoryData: NewsCategoryUpdateDto) => {
  const response = await axiosInstance.put(`/newscategory/${id}`, categoryData);
  return response.data;
};

// Delete category
export const deleteCategory = async (id: string) => {
  const response = await axiosInstance.delete(`/newscategory/${id}`);
  return response.data;
}; 