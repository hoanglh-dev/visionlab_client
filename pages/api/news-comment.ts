import axiosInstance from "@/pages/api/customize-axios";

export interface NewsCommentDto {
  id: string;
  newsId: string;
  authorName: string;
  content: string;
  token: string | null;
  isDeleted: boolean | null;
  createdAt: string;
  replies?: NewsReplyDto[];
}

export interface NewsReplyDto {
  id: string;
  commentId: string;
  authorName: string;
  content: string;
  token: string;
  isDeleted: boolean;
  createdAt: string;
}

export interface NewsReactionDto {
  id: string;
  newsId: string;
  reactionType: string;
  token: string;
  isDeleted: boolean;
  createdAt: string;
}

export interface CommentReactionDto {
  id: string;
  commentId: string;
  reactionType: string;
  token: string;
  isDeleted: boolean;
  createdAt: string;
}

// Request interfaces
export interface CreateReactionRequest {
  newsId: string;
  reactionType: string;
  token: string;
}

export interface CreateCommentRequest {
  newsId: string;
  authorName: string;
  content: string;
  token: string;
}

export interface CreateReplyRequest {
  commentId: string;
  authorName: string;
  content: string;
  token: string;
}

export const createReaction = async (newsId: string, reactionType: string, token: string) => {
  const requestData: CreateReactionRequest = {
    newsId,
    reactionType,
    token,
  };
  const response = await axiosInstance.post(`/Reaction`, requestData);
  return response.data;
};

export const updateReaction = async (reactionId: string, reactionType: string, token: string) => {
  const response = await axiosInstance.put(`/Reaction/${reactionId}`, {
    reactionType,
    token
  });
  return response.data;
};

export const removeReaction = async (reactionId: string) => {
  const response = await axiosInstance.delete(`/Reaction/${reactionId}`);
  return response.data;
};

export const createComment = async (newsId: string, content: string, token: string, authorName?: string) => {
  const requestData: CreateCommentRequest = {
    newsId,
    authorName: authorName || 'Anonymous',
    content,
    token,
  };
  const response = await axiosInstance.post(`/Comment`, requestData);
  return response.data;
};

interface updateComment{
  authorName: string;
  content: string;
  token: string;
}

export const updateComment = async (commentId: string, content: string, token: string, authorName?: string) => {
  const requestData: updateComment = {
    authorName: authorName || 'Anonymous',
    content,
    token,
  };
  const response = await axiosInstance.put(`/Comment/${commentId}`, requestData);
  return response.data;
};

export const deleteComment = async (commentId: string) => {
  const response = await axiosInstance.delete(`/Comment/${commentId}`);
  return response.data;
};

export const createReply = async (newsId: string, commentId: string, content: string, token: string, authorName?: string) => {
  const requestData: CreateReplyRequest = {
    commentId,
    authorName: authorName || 'Anonymous',
    content,
    token,
  };
  const response = await axiosInstance.post(`/Reply`, requestData);
  return response.data;
};

export const updateReply = async (replyId: string, authorName: string, content: string, token: string) => {
    const response = await axiosInstance.put(`/Reply/${replyId}`, {
    authorName,
    content,
    token,
  });
  return response.data;
};

export const deleteReply = async (replyId: string) => {
  const response = await axiosInstance.delete(`/Reply/${replyId}`);
  return response.data;
};
export const createCommentReaction = async (commentId: string, reactionType: string, token: string) => {
  const response = await axiosInstance.post(`/CommentReaction`, {
    commentId,
    reactionType,
    token,
  });
  return response.data;
};

export const deleteCommentReaction = async (commentId: string) => {
  const response = await axiosInstance.delete(`/CommentReaction/${commentId}`);
  return response.data;
};

export const updateCommentReaction = async (commentId: string, reactionType: string, token: string) => {
  const response = await axiosInstance.put(`/CommentReaction/${commentId}`, {
    reactionType,
    token,
  });
  return response.data;
};