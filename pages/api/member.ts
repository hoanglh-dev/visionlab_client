import axios from "axios";
import { optimizeImage } from "@/lib/optimizeImage";
import axiosInstance from "@/pages/api/customize-axios";

export interface MemberDto {
  id: string;
  slug?: string | null;
  name?: string;
  fullName?: string;
  title?: string;
  email?: string;
  phone?: string;
  bio?: string;
  imageUrl?: string;
  profileImageUrl?: string;
  website?: string;
  socialLinks?: Record<string, string>;
  researchInterests?: string;
  memberType: string; // e.g., 'Faculty', 'Student', 'Staff', etc.
  createdAt: string;
  updatedAt?: string;
  
  // Additional details based on type
  studentDetails?: StudentCreateDto;
  facultyDetails?: FacultyCreateDto;
  alumnusDetails?: AlumnusCreateDto;
}

// Student details DTO
export interface StudentCreateDto {
  studentType: 'PostDoc' | 'Ph.D. Courses' | 'M.S. Courses';
  education?: string;
  currentUniversity?: string;
  department?: string;
}

// Faculty details DTO
export interface FacultyCreateDto {
  title?: string;
  department?: string;
  university?: string;
  address?: string;
  phone?: string;
  fax?: string;
  scholarProfileUrl?: string;
}

// Alumnus details DTO
export interface AlumnusCreateDto {
  graduationType?: string;
  graduationDate?: string;
  education?: string;
  currentAffiliation?: string;
}

export interface MemberCreateDto {
  fullName: string;
  email?: string;
  researchInterests?: string;
  profileImageUrl?: string;
  memberType: string;
  
  // Additional details based on type
  studentDetails?: StudentCreateDto;
  facultyDetails?: FacultyCreateDto;
  alumnusDetails?: AlumnusCreateDto;
}

export interface MemberUpdateDto {
  fullName?: string;
  email?: string;
  researchInterests?: string;
  profileImageUrl?: string;
  memberType?: string;
  
  // Additional details based on type
  studentDetails?: StudentCreateDto;
  facultyDetails?: FacultyCreateDto;
  alumnusDetails?: AlumnusCreateDto;
}

// Get all members with optional filters
export const getAllMembers = async (memberType?: string, keyword?: string) => {
  const params: Record<string, string> = {};
  if (memberType) params.memberType = memberType;
  if (keyword) params.keyword = keyword;
  
  const response = await axiosInstance.get("/member", { params });
  return response;
};

// Get member by ID
export const getMemberById = async (id: string) => {
  const response = await axiosInstance.get(`/member/${id}`);
  return response;
};

// Get members by type
export const getMembersByType = async (memberType: string) => {
  const response = await axiosInstance.get(`/member/type/${memberType}`);
  return response.data.data || [];
};

// Create member
export const createMember = async (memberData: MemberCreateDto): Promise<string | any> => {
  try {
    const response = await axiosInstance.post("/member", memberData);
    if (response.data.isSuccess) {
      return response.data.data; // Return the ID string on success
    }
    // If not successful, return the full response for error handling
    return response.data;
  } catch (error) {
    // Let the caller handle the error
    throw error;
  }
};

// Update member
export const updateMember = async (id: string, memberData: MemberUpdateDto): Promise<any> => {
  try {
    const response = await axiosInstance.put(`/member/${id}`, memberData);
    return response.data;
  } catch (error) {
    // Let the caller handle the error
    throw error;
  }
};

// Delete member
export const deleteMember = async (id: string) => {
  const response = await axiosInstance.delete(`/member/${id}`);
  return response.data;
};

// Upload member profile image
export const uploadMemberImage = async (memberId: string, file: File): Promise<string> => {
  // Nén/resize trước khi upload để trang nhẹ và nhanh hơn.
  const optimized = await optimizeImage(file);
  const contentType = optimized.type || 'image/jpeg';

  // 1. Lấy URL PUT có chữ ký (API chỉ ký, không nhận bytes)
  const presignRes = await axiosInstance.get('/imageupload/presign', {
    params: { folder: 'members', fileName: optimized.name, contentType },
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
  const attachRes = await axiosInstance.post(`/imageupload/attach/members/${memberId}`, { url: objectUrl });
  return attachRes.data.data;
}; 
export const deleteMemberImage = async (filePath: string) => {
  const response = await axiosInstance.delete(`/ImageUpload/${filePath}`);
  return response.data;
};