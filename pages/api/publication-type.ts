import axiosInstance from "@/pages/api/customize-axios";

export interface PublicationTypeDto {
  id: string;
  typeName: string;
  description: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface PublicationTypeCreateDto {
  typeName: string;
  description?: string;
}

// Get all publication types
export const getAllPublicationTypes = async () => {
  const response = await axiosInstance.get("/publicationtype");
  return response.data;
};

// Get publication type by ID
export const getPublicationTypeById = async (id: string) => {
  const response = await axiosInstance.get(`/publicationtype/${id}`);
  return response.data;
};

// Get publication type by name
export const getPublicationTypeByName = async (name: string) => {
  const response = await axiosInstance.get(`/publicationtype/name/${name}`);
  return response.data;
};

// Create publication type
export const createPublicationType = async (typeData: PublicationTypeCreateDto) => {
  const response = await axiosInstance.post("/publicationtype", typeData);
  return response.data;
};

// Update publication type
export const updatePublicationType = async (id: string, typeData: PublicationTypeDto) => {
  const response = await axiosInstance.put(`/publicationtype/${id}`, typeData);
  return response.data;
};

// Delete publication type
export const deletePublicationType = async (id: string) => {
  const response = await axiosInstance.delete(`/publicationtype/${id}`);
  return response.data;
}; 