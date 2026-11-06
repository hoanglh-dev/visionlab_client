import axios from "axios";
import { optimizeImage } from "@/lib/optimizeImage";
import axiosInstance from "@/pages/api/customize-axios";

export interface NewsDto {
  id: string;
  slug?: string | null;
  title: string;
  content: string;
  shortDescription: string | null;
  authorId: string | null;
  authorName: string;
  publishedDate: string;
  category: string;
  eventDate: string | null;
  eventLocation: string | null;
  imageUrl: string | null;
  commentsCount: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface ApiResponse<T = any> {
  isSuccess: boolean;
  code: number;
  data: T;
  responseFailed: any;
  message: string;
}

export interface NewsReqDto {
  title: string;
  content: string;
  shortDescription?: string;
  authorId?: string;
  category?: string;
  eventDate?: string;
  eventLocation?: string;
  imageUrl?: string;
}

// Get all news with optional filters
export const getNews = async (category?: string, keyword?: string) => {
  const params: Record<string, string> = {};
  if (category) params.category = category;
  if (keyword) params.keyword = keyword;
  
  const response = await axiosInstance.get("/news", { params });
  return response;
};

// Get news by ID
export const getNewsById = async (id: string) => {
  const response = await axiosInstance.get(`/news/detail/${id}`);
  return response.data.data;
};

// Get latest news
export const getLatestNews = async (count: number) => {
  const response = await axiosInstance.get(`/news/latest/${count}`);
  return response.data.data;
};

// Get news by category
export const getNewsByCategory = async (category: string) => {
  const response = await axiosInstance.get(`/news/category/${category}`);
  return response.data.data;
};

// Get news by author
export const getNewsByAuthor = async (authorId: string) => {
  const response = await axiosInstance.get(`/news/author/${authorId}`);
  return response.data.data;
};

const sanitizeNewsData = (data: NewsReqDto): any => {
  const sanitized = { ...data };
  if (sanitized.eventDate === '') sanitized.eventDate = undefined;
  if (sanitized.shortDescription === '') sanitized.shortDescription = undefined;
  if (sanitized.eventLocation === '') sanitized.eventLocation = undefined;
  if (sanitized.imageUrl === '') sanitized.imageUrl = undefined;
  if (sanitized.authorId === '') sanitized.authorId = undefined;
  if (sanitized.category === '') sanitized.category = undefined;
  return sanitized;
};

// Create news
export const createNews = async (newsData: NewsReqDto) => {
  const sanitized = sanitizeNewsData(newsData);
  const response = await axiosInstance.post("/news", sanitized);
  return response.data?.data;
};

// Update news
export const updateNews = async (id: string, newsData: NewsReqDto) => {
  const sanitized = sanitizeNewsData(newsData);
  const response = await axiosInstance.put(`/news/${id}`, sanitized);
  return response.data;
};

// Delete news
export const deleteNews = async (id: string) => {
  const response = await axiosInstance.delete(`/news/${id}`);
  return response.data.data;
};

export const uploadNewsImage = async (newsId: string, image: File) => {
  // Nén/resize trước khi upload để trang nhẹ và nhanh hơn.
  const optimized = await optimizeImage(image);
  const contentType = optimized.type || 'image/jpeg';

  // 1. Lấy URL PUT có chữ ký (API chỉ ký, không nhận bytes)
  const presignRes = await axiosInstance.get('/imageupload/presign', {
    params: { folder: 'news', fileName: optimized.name, contentType },
  });
  const { uploadUrl, objectUrl } = presignRes.data.data;

  // 2. Upload thẳng lên R2 (kèm cache 1 năm vì tên file có GUID, nội dung bất biến)
  await axios.put(uploadUrl, optimized, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });

  // 3. Chỉ lưu URL vào DB qua API
  const attachRes = await axiosInstance.post(`/imageupload/attach/news/${newsId}`, { url: objectUrl });
  return attachRes.data.data;
};


