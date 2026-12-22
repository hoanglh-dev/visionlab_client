import axiosInstance from "@/pages/api/customize-axios";

export interface PublicationDto {
  id: string;
  slug?: string | null;
  code: string;
  doi?: string | null;
  title: string;
  authors: string;
  conference: string;
  conferenceFullName: string;
  conferenceYear: number;
  publicationTypeId: string;
  publicationTypeName?: string;
  publishedDate: string;
  abstract: string;
  paperUrl: string;
  codeUrl: string;
  newsId: string | null;
  authorDetails: {
    memberId: string;
    authorOrder: number;
    isCorrespondingAuthor: boolean;
    isEqualContribution: boolean;
  }[];
  keywords: string[];
}

export interface PublicationCreateDto {
  code: string;
  doi?: string | null;
  title: string;
  authors: string;
  conference: string;
  conferenceFullName: string;
  conferenceYear: number;
  publicationTypeId: string;
  publishedDate: string;
  abstract: string;
  paperUrl: string;
  codeUrl: string;
  newsId: string | null;
  authorDetails: {
    memberId: string;
    authorOrder: number;
    isCorrespondingAuthor: boolean;
    isEqualContribution: boolean;
  }[];
  keywords: string[];
}

// Get all publications with optional keyword filter
export const getAllPublications = async (keyword?: string) => {
  const response = await axiosInstance.get("/publication", {
    params: { keyword }
  });
  return response.data;
};

// Get publication by ID
export const getPublicationById = async (id: string) => {
  const response = await axiosInstance.get(`/publication/${id}`);
  return response.data;
};

// Get publications by type
export const getPublicationsByType = async (typeId: string) => {
  const response = await axiosInstance.get(`/publication/type/${typeId}`);
  return response.data;
};

// Get publications by author
export const getPublicationsByAuthor = async (memberId: string) => {
  const response = await axiosInstance.get(`/publication/author/${memberId}`);
  return response.data;
};

// Get publications by keyword
export const getPublicationsByKeyword = async (keyword: string) => {
  const response = await axiosInstance.get(`/publication/keyword/${keyword}`);
  return response.data;
};

// Get publications by publication type name (International/Domestic) with optional keyword
export const getPublicationsByTypeName = async (publicationTypeName?: string, keyword?: string, year?: number) => {
  const response = await axiosInstance.get("/publication", {
    params: { publicationTypeName: publicationTypeName, keyword, year }
  });
  return response.data;
};

// Trang chủ: chỉ lấy vài publication mới nhất + tổng số (payload nhỏ)
export const getRecentPublications = async (limit = 3) => {
  const response = await axiosInstance.get("/publication/recent", {
    params: { limit }
  });
  return response.data;
};

// Create new publication
export const createPublication = async (publicationDto: PublicationCreateDto) => {
  const response = await axiosInstance.post("/publication", publicationDto);
  return response.data;
};  

// Update publication
export const updatePublication = async (id: string, publicationData: PublicationCreateDto) => {
  const response = await axiosInstance.put(`/publication/${id}`, publicationData);
  return response.data;
};

// Delete publication
export const deletePublication = async (id: string) => {
  const response = await axiosInstance.delete(`/publication/${id}`);
  return response.data;
}; 