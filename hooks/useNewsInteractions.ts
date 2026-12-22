import { useState, useCallback } from 'react';
import { useCookieConsent } from '@/context/CookieConsentContext';
import {
  createComment,
  updateComment,
  deleteComment,
  createReply,
  updateReply,
  deleteReply,
  createReaction,
  removeReaction as removeReactionApi,
  updateReaction,
  createCommentReaction,
  deleteCommentReaction,
  updateCommentReaction,
  NewsCommentDto,
  NewsReplyDto,
  NewsReactionDto,
  CommentReactionDto,
} from '@/pages/api/news-comment';

export const useNewsInteractions = (
  newsId: string,
  initialComments: NewsCommentDto[] = [],
  initialReplies: NewsReplyDto[] = [],
  initialReactions: NewsReactionDto[] = [],
  initialCommentReactions: CommentReactionDto[] = []
) => {
  const { getUserToken, hasConsented } = useCookieConsent();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Local state management
  const [comments, setComments] = useState<NewsCommentDto[]>(initialComments);
  const [replies, setReplies] = useState<NewsReplyDto[]>(initialReplies);
  const [reactions, setReactions] = useState<NewsReactionDto[]>(initialReactions);
  const [commentReactions, setCommentReactions] = useState<CommentReactionDto[]>(initialCommentReactions);

  const getToken = useCallback(() => {
    if (!hasConsented) {
      throw new Error('Cookie consent required to interact with news');
    }
    const token = getUserToken();
    if (!token) {
      throw new Error('User token not found');
    }
    return token;
  }, [hasConsented, getUserToken]);

  const handleError = useCallback((error: any) => {
    console.error('News interaction error:', error);
    const message = error.response?.data?.message || error.message || 'An error occurred';
    setError(message);
    setTimeout(() => setError(null), 5000);
  }, []);

  // Comment functions
  const addComment = useCallback(async (content: string, authorName?: string) => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      const response = await createComment(newsId, content, token, authorName);
      
      // Debug logging
      
      if (response.isSuccess) {
        // Add new comment to local state with the actual ID from server
        const newComment: NewsCommentDto = {
          id: response.data, // response.data is the comment ID string
          newsId,
          authorName: authorName || 'Anonymous',
          content,
          token,
          isDeleted: false,
          createdAt: new Date().toISOString(),
        };
        setComments(prev => [...prev, newComment]);
      }
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [newsId, getToken, handleError]);

  const editComment = useCallback(async (commentId: string, content: string) => {
    try {
      if (!commentId) {
        throw new Error('Comment ID is required');
      }
      
      setLoading(true);
      setError(null);
      const token = getToken();
      const response = await updateComment(commentId, content, token);
      if (response.isSuccess) {
        // Update comment in local state
        setComments(prev => 
          prev.map(comment => 
            comment.id === commentId 
              ? { ...comment, content }
              : comment
          )
        );
      }
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [getToken, handleError]);

  const removeComment = useCallback(async (commentId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Debug logging
      
      if (!commentId) {
        throw new Error('Comment ID is required');
      }
      
      // Find the comment to ensure it exists
      const existingComment = comments.find(
        comment => comment.id === commentId && !comment.isDeleted
      );
      
      
      if (!existingComment) {
        throw new Error('Comment not found');
      }
      
      const response = await deleteComment(commentId);
      
      if (response.isSuccess) {
        // Mark comment as deleted in local state
        setComments(prev => 
          prev.map(comment => 
            comment.id === commentId 
              ? { ...comment, isDeleted: true }
              : comment
          )
        );
        // Also remove replies for this comment
        setReplies(prev => 
          prev.map(reply => 
            reply.commentId === commentId 
              ? { ...reply, isDeleted: true }
              : reply
          )
        );
      }
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [comments, handleError]);

  // Reply functions
  const addReply = useCallback(async (commentId: string, content: string, authorName?: string) => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      const response = await createReply(newsId, commentId, content, token, authorName);
      
      // Debug logging
      
      if (response.isSuccess) {
        // Add new reply to local state with the actual ID from server
        const newReply: NewsReplyDto = {
          id: response.data, // response.data is the reply ID string
          commentId,
          authorName: authorName || 'Anonymous',
          content,
          token,
          isDeleted: false,
          createdAt: new Date().toISOString(),
        };
        setReplies(prev => [...prev, newReply]);
      }
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [newsId, getToken, handleError]);

  const editReply = useCallback(async (replyId: string, authorName: string, content: string) => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      const response = await updateReply(replyId, authorName, content, token);
      if (response.isSuccess) {
        // Update reply in local state
        setReplies(prev => 
          prev.map(reply => 
            reply.id === replyId 
              ? { ...reply, content }
              : reply
          )
        );
      }
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [newsId, getToken, handleError]);

  const removeReply = useCallback(async (replyId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Debug logging
      
      if (!replyId) {
        throw new Error('Reply ID is required');
      }
      
      // Find the reply to ensure it exists
      const existingReply = replies.find(
        reply => reply.id === replyId && !reply.isDeleted
      );
      
      
      if (!existingReply) {
        throw new Error('Reply not found');
      }
      
      const response = await deleteReply(replyId);
      
      if (response.isSuccess) {
        // Mark reply as deleted in local state
        setReplies(prev => 
          prev.map(reply => 
            reply.id === replyId 
              ? { ...reply, isDeleted: true }
              : reply
          )
        );
      }
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [replies, getToken, handleError]);

  // Reaction functions
  const addReaction = useCallback(async (reactionType: string) => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      
      // Check if user already has a reaction (any type)
      const existingReaction = reactions.find(
        reaction => 
          reaction.token === token && 
          !reaction.isDeleted
      );
      
      
      if (existingReaction) {
        // User already has a reaction, update it
        
        // Use updateReaction API instead of delete + create
        const updateResponse = await updateReaction(existingReaction.id, reactionType, token);
        
        if (updateResponse.isSuccess) {
          // Update reaction in local state
          setReactions(prev => 
            prev.map(reaction => 
              reaction.id === existingReaction.id
                ? { ...reaction, reactionType }
                : reaction
            )
          );
        }
        return updateResponse;
      } else {
        // User doesn't have any reaction, create new one
        const response = await createReaction(newsId, reactionType, token);
        
        // Debug logging
        
        if (response.isSuccess) {
          // Add new reaction to local state with the actual ID from server
          const newReaction: NewsReactionDto = {
            id: response.data, // response.data is the reaction ID string
            newsId,
            reactionType,
            token,
            isDeleted: false,
            createdAt: new Date().toISOString(),
          };
          setReactions(prev => [...prev, newReaction]);
        }
        return response;
      }
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [newsId, reactions, getToken, handleError]);

  const removeReaction = useCallback(async (reactionType: string) => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      
      // Debug logging
      
      // Find the reaction ID based on reactionType and user token
      const existingReaction = reactions.find(
        reaction => 
          reaction.reactionType === reactionType && 
          reaction.token === token && 
          !reaction.isDeleted
      );
      
      
      if (!existingReaction) {
        throw new Error('Reaction not found');
      }
      
      const response = await removeReactionApi(existingReaction.id);
      
      if (response.isSuccess) {
        // Mark reaction as deleted in local state
        setReactions(prev => 
          prev.map(reaction => 
            reaction.id === existingReaction.id
              ? { ...reaction, isDeleted: true }
              : reaction
          )
        );
      }
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [reactions, getToken, handleError]);

  // Comment Reaction functions
  const addCommentReaction = useCallback(async (commentId: string, reactionType: string) => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      
      // Check if user already has a reaction for this comment (any type)
      const existingCommentReaction = commentReactions.find(
        reaction => 
          reaction.commentId === commentId &&
          reaction.token === token && 
          !reaction.isDeleted
      );
      
      
      if (existingCommentReaction) {
        // User already has a reaction for this comment, update it
        
        // Use updateCommentReaction API
        const updateResponse = await updateCommentReaction(existingCommentReaction.id, reactionType, token);
        
        if (updateResponse.isSuccess) {
          // Update reaction in local state
          setCommentReactions(prev => 
            prev.map(reaction => 
              reaction.id === existingCommentReaction.id
                ? { ...reaction, reactionType }
                : reaction
            )
          );
        }
        return updateResponse;
      } else {
        // User doesn't have any reaction for this comment, create new one
        const response = await createCommentReaction(commentId, reactionType, token);
        
        // Debug logging
        
        if (response.isSuccess) {
          // Add new comment reaction to local state with the actual ID from server
          const newCommentReaction: CommentReactionDto = {
            id: response.data, // response.data is the comment reaction ID string
            commentId,
            reactionType,
            token,
            isDeleted: false,
            createdAt: new Date().toISOString(),
          };
          setCommentReactions(prev => [...prev, newCommentReaction]);
        }
        return response;
      }
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [commentReactions, getToken, handleError]);

  const removeCommentReaction = useCallback(async (commentReactionId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Debug logging
      
      // Find the comment reaction by ID
      const existingCommentReaction = commentReactions.find(
        reaction => 
          reaction.id === commentReactionId && 
          !reaction.isDeleted
      );
      
      
      if (!existingCommentReaction) {
        throw new Error('Comment reaction not found');
      }
      
      const response = await deleteCommentReaction(commentReactionId);
      
      if (response.isSuccess) {
        // Mark comment reaction as deleted in local state
        setCommentReactions(prev => 
          prev.map(reaction => 
            reaction.id === commentReactionId
              ? { ...reaction, isDeleted: true }
              : reaction
          )
        );
      }
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [commentReactions, handleError]);

  // Utility functions for comment reactions
  const getCommentReactionCount = useCallback((commentId: string, type: string) => {
    return commentReactions.filter((r) => 
      r.commentId === commentId && 
      r.reactionType === type && 
      !r.isDeleted
    ).length;
  }, [commentReactions]);

  const hasUserCommentReaction = useCallback((commentId: string, type: string) => {
    const userToken = getUserToken();
    return commentReactions.some(
      (r) => 
        r.commentId === commentId && 
        r.reactionType === type && 
        r.token === userToken && 
        !r.isDeleted
    );
  }, [commentReactions, getUserToken]);

  const getUserCommentReaction = useCallback((commentId: string) => {
    const userToken = getUserToken();
    return commentReactions.find(
      (r) => 
        r.commentId === commentId && 
        r.token === userToken && 
        !r.isDeleted
    );
  }, [commentReactions, getUserToken]);

  return {
    // State
    loading,
    error,
    hasConsented,
    comments,
    replies,
    reactions,
    commentReactions,
    
    // Comment functions
    addComment,
    editComment,
    removeComment,
    
    // Reply functions
    addReply,
    editReply,
    removeReply,
    
    // Reaction functions
    addReaction,
    removeReaction,
    // Comment Reaction functions
    addCommentReaction,
    removeCommentReaction,
    // Utility
    getToken,
    // Utility functions for comment reactions
    getCommentReactionCount,
    hasUserCommentReaction,
    getUserCommentReaction
  };
}; 