import React, { useState, useRef, useEffect } from "react";
import { useNewsInteractions } from "@/hooks/useNewsInteractions";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiMessageCircle,
  FiHeart,
  FiThumbsUp,
  FiEdit3,
  FiTrash2,
  FiSend,
  FiX,
  FiCheck,
  FiAlertCircle,
} from "react-icons/fi";
import { formatDistanceToNow } from "date-fns";
import {
  NewsCommentDto,
  NewsReplyDto,
  NewsReactionDto,
  CommentReactionDto,
} from "@/pages/api/news-comment";

interface NewsInteractionsProps {
  newsId: string;
  initialComments: NewsCommentDto[];
  initialReplies: NewsReplyDto[];
  initialReactions: NewsReactionDto[];
  initialCommentReactions: CommentReactionDto[];
}

const NewsInteractions: React.FC<NewsInteractionsProps> = ({
  newsId,
  initialComments,
  initialReplies,
  initialReactions,
  initialCommentReactions,
}) => {
  console.log("NewsInteractions rendered with comments:", initialComments); // Debug log

  const { hasConsented, getUserToken } = useCookieConsent();
  const {
    loading,
    error,
    comments,
    replies,
    reactions,
    commentReactions,
    addComment,
    editComment,
    removeComment,
    addReply,
    editReply,
    removeReply,
    addReaction,
    removeReaction,
    addCommentReaction,
    removeCommentReaction,
    hasUserCommentReaction,
    getUserCommentReaction,
    getCommentReactionCount,
  } = useNewsInteractions(
    newsId,
    initialComments,
    initialReplies,
    initialReactions,
    initialCommentReactions
  );

  const [newComment, setNewComment] = useState("");
  const [newCommentAuthor, setNewCommentAuthor] = useState("");
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyAuthor, setReplyAuthor] = useState("");
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showCommentReactionPicker, setShowCommentReactionPicker] = useState<
    string | null
  >(null);
  const reactionPickerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const commentReactionPickerRef = useRef<HTMLDivElement>(null);
  const commentButtonRef = useRef<HTMLButtonElement>(null);
  const commentHoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        reactionPickerRef.current &&
        !reactionPickerRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setShowReactionPicker(false);
      }

      if (
        commentReactionPickerRef.current &&
        !commentReactionPickerRef.current.contains(event.target as Node) &&
        commentButtonRef.current &&
        !commentButtonRef.current.contains(event.target as Node)
      ) {
        setShowCommentReactionPicker(null);
      }
    };

    if (showReactionPicker || showCommentReactionPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showReactionPicker, showCommentReactionPicker]);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setShowReactionPicker(true);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setShowReactionPicker(false);
    }, 300); // Small delay to prevent flickering
  };

  const handleCommentMouseEnter = (commentId: string) => {
    if (commentHoverTimeoutRef.current) {
      clearTimeout(commentHoverTimeoutRef.current);
    }
    setShowCommentReactionPicker(commentId);
  };

  const handleCommentMouseLeave = () => {
    commentHoverTimeoutRef.current = setTimeout(() => {
      setShowCommentReactionPicker(null);
    }, 300); // Small delay to prevent flickering
  };

  const handleButtonClick = () => {
    const userReactionType = getUserReactionType();
    if (userReactionType) {
      // If user has a reaction, remove it
      handleReaction(userReactionType);
    }
    // If no reaction, do nothing (picker will show on hover)
  };

  const handleCommentReactionClick = (commentId: string) => {
    const userReaction = getUserCommentReaction(commentId);
    if (userReaction) {
      // If user has a reaction, remove it
      removeCommentReaction(userReaction.id);
    }
    // If no reaction, do nothing (picker will show on hover)
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    await addComment(newComment, newCommentAuthor || undefined);
    setNewComment("");
    setNewCommentAuthor("");
  };

  const handleEditComment = async (commentId: string) => {
    if (!editText.trim()) return;
    if (!commentId) {
      console.error("Comment ID is undefined!");
      return;
    }

    console.log("Editing comment with ID:", commentId); // Debug log
    await editComment(commentId, editText);
    setEditingComment(null);
    setEditText("");
  };

  const handleRemoveComment = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    await removeComment(commentId);
  };

  const handleAddReply = async (commentId: string) => {
    if (!replyText.trim()) return;

    await addReply(commentId, replyText, replyAuthor || undefined);
    setReplyingTo(null);
    setReplyText("");
    setReplyAuthor("");
  };

  const handleEditReply = async (
    replyId: string,
    authorName: string,
    content: string
  ) => {
    if (!editText.trim()) return;

    await editReply(replyId, authorName, content);
    setEditingComment(null);
    setEditText("");
  };

  const handleRemoveReply = async (replyId: string) => {
    if (!confirm("Are you sure you want to delete this reply?")) return;

    await removeReply(replyId);
  };

  const handleReaction = async (reactionType: string) => {
    const userToken = getUserToken();
    const hasReaction = reactions.some(
      (r) =>
        r.reactionType === reactionType && r.token === userToken && !r.isDeleted
    );

    if (hasReaction) {
      await removeReaction(reactionType);
    } else {
      await addReaction(reactionType);
    }
  };

  const getReactionCount = (type: string) => {
    return reactions.filter((r) => r.reactionType === type && !r.isDeleted)
      .length;
  };

  const getUserReactionType = () => {
    const userToken = getUserToken();
    const userReaction = reactions.find(
      (r) => r.token === userToken && !r.isDeleted
    );
    return userReaction?.reactionType || null;
  };

  const getTotalReactions = () => {
    return reactions.filter((r) => !r.isDeleted).length;
  };

  const getTotalCommentReactions = (commentId: string) => {
    return commentReactions.filter(
      (r) => r.commentId === commentId && !r.isDeleted
    ).length;
  };

  const getRepliesForComment = (commentId: string) => {
    return replies.filter((r) => r.commentId === commentId && !r.isDeleted);
  };

  const canEditComment = (comment: NewsCommentDto) => {
    const userToken = getUserToken();
    return comment.token === userToken;
  };

  const canEditReply = (reply: NewsReplyDto) => {
    const userToken = getUserToken();
    return reply.token === userToken;
  };

  if (!hasConsented) {
    return (
      <Card className="mt-6">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 text-muted-foreground">
            <FiAlertCircle className="h-5 w-5" />
            <p>Please accept cookies to interact with this news article.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-50 border border-red-200 rounded-lg p-4"
          >
            <div className="flex items-center gap-2 text-red-800">
              <FiAlertCircle className="h-4 w-4" />
              <span className="text-sm">{error}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern Reactions */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <FiHeart className="h-5 w-5 text-red-500" />
            Reactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Main Reaction Button */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <Button
                  ref={buttonRef}
                  variant="outline"
                  size="lg"
                  onClick={handleButtonClick}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  disabled={loading}
                  className="relative group transition-all duration-300 hover:shadow-lg hover:scale-105 border-2 hover:border-blue-500"
                >
                  <div className="flex items-center gap-2">
                    {getUserReactionType() ? (
                      <span className="text-2xl">
                        {getUserReactionType() === "like" && "👍"}
                        {getUserReactionType() === "love" && "❤️"}
                        {getUserReactionType() === "haha" && "😂"}
                        {getUserReactionType() === "wow" && "😮"}
                        {getUserReactionType() === "sad" && "😢"}
                        {getUserReactionType() === "angry" && "😠"}
                      </span>
                    ) : (
                      <FiThumbsUp className="h-5 w-5 group-hover:text-blue-500 transition-colors" />
                    )}
                    <span className="font-medium">
                      {getUserReactionType() ? "Reacted" : "React"}
                    </span>
                  </div>
                </Button>

                {/* Reaction Picker */}
                <AnimatePresence>
                  {showReactionPicker && (
                    <motion.div
                      ref={reactionPickerRef}
                      initial={{ opacity: 0, scale: 0.8, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: 10 }}
                      onMouseEnter={handleMouseEnter}
                      onMouseLeave={handleMouseLeave}
                      className="fixed bottom-auto left-auto transform -translate-x-1/2 mb-4 z-[99999]"
                      style={{
                        top: buttonRef.current
                          ? buttonRef.current.getBoundingClientRect().top - 80
                          : "auto",
                        left: buttonRef.current
                          ? buttonRef.current.getBoundingClientRect().left +
                            buttonRef.current.offsetWidth / 2
                          : "auto",
                      }}
                    >
                      <div className="bg-card border border-border rounded-2xl shadow-2xl p-3 flex items-center gap-2">
                        {[
                          {
                            type: "like",
                            emoji: "👍",
                            label: "Like",
                            color:
                              "hover:bg-blue-100 dark:hover:bg-blue-900/50",
                          },
                          {
                            type: "love",
                            emoji: "❤️",
                            label: "Love",
                            color: "hover:bg-red-100 dark:hover:bg-red-900/50",
                          },
                          {
                            type: "haha",
                            emoji: "😂",
                            label: "Haha",
                            color:
                              "hover:bg-yellow-100 dark:hover:bg-yellow-900/50",
                          },
                          {
                            type: "wow",
                            emoji: "😮",
                            label: "Wow",
                            color:
                              "hover:bg-purple-100 dark:hover:bg-purple-900/50",
                          },
                          {
                            type: "sad",
                            emoji: "😢",
                            label: "Sad",
                            color:
                              "hover:bg-blue-100 dark:hover:bg-blue-900/50",
                          },
                          {
                            type: "angry",
                            emoji: "😠",
                            label: "Angry",
                            color: "hover:bg-red-100 dark:hover:bg-red-900/50",
                          },
                        ].map((reaction) => (
                          <motion.button
                            key={reaction.type}
                            whileHover={{ scale: 1.2, y: -3 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => {
                              handleReaction(reaction.type);
                              setShowReactionPicker(false);
                            }}
                            className={`w-12 h-12 rounded-full flex flex-col items-center justify-center text-lg transition-all duration-200 ${reaction.color} hover:shadow-lg group`}
                            title={reaction.label}
                          >
                            <span className="text-xl">{reaction.emoji}</span>
                            <span className="text-xs font-medium text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                              {reaction.label}
                            </span>
                          </motion.button>
                        ))}
                      </div>
                      {/* Arrow */}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-card"></div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Reaction Summary */}
              {getTotalReactions() > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1">
                    {reactions
                      .filter((r) => !r.isDeleted)
                      .slice(0, 3)
                      .map((reaction, index) => (
                        <div
                          key={index}
                          className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs border-2 border-white"
                        >
                          {reaction.reactionType === "like" && "👍"}
                          {reaction.reactionType === "love" && "❤️"}
                          {reaction.reactionType === "haha" && "😂"}
                          {reaction.reactionType === "wow" && "😮"}
                          {reaction.reactionType === "sad" && "😢"}
                          {reaction.reactionType === "angry" && "😠"}
                        </div>
                      ))}
                  </div>
                  <span className="text-sm text-muted-foreground font-medium">
                    {getTotalReactions()} reaction
                    {getTotalReactions() !== 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </div>

            {/* Reaction Breakdown */}
            {getTotalReactions() > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4 pt-4 border-t border-border"
              >
                <div className="flex flex-wrap gap-2">
                  {[
                    { type: "like", emoji: "👍", label: "Like" },
                    { type: "love", emoji: "❤️", label: "Love" },
                    { type: "haha", emoji: "😂", label: "Haha" },
                    { type: "wow", emoji: "😮", label: "Wow" },
                    { type: "sad", emoji: "😢", label: "Sad" },
                    { type: "angry", emoji: "😠", label: "Angry" },
                  ].map((reaction) => {
                    const count = getReactionCount(reaction.type);
                    if (count === 0) return null;

                    return (
                      <motion.div
                        key={reaction.type}
                        whileHover={{ scale: 1.05 }}
                        className="flex items-center gap-2 px-3 py-2 bg-muted rounded-full text-sm hover:bg-accent transition-colors"
                      >
                        <span className="text-base">{reaction.emoji}</span>
                        <span className="text-muted-foreground font-medium">
                          {count}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {reaction.label}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Comments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FiMessageCircle className="h-5 w-5" />
            Comments ({comments.filter((c) => !c.isDeleted).length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Comment */}
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-sm font-medium text-foreground mb-1 block">
                  Your Name (optional)
                </label>
                <Input
                  placeholder="Enter your name..."
                  value={newCommentAuthor}
                  onChange={(e) => setNewCommentAuthor(e.target.value)}
                  className="w-full"
                  disabled={loading}
                />
              </div>
            </div>
            <Textarea
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="min-h-[80px]"
              disabled={loading}
            />
            <div className="flex justify-end">
              <Button
                onClick={handleAddComment}
                disabled={loading || !newComment.trim()}
                className="flex items-center gap-2"
              >
                <FiSend className="h-4 w-4" />
                Post Comment
              </Button>
            </div>
          </div>

          <Separator />

          {/* Comments List */}
          <div className="space-y-4">
            {comments
              .filter((comment) => !comment.isDeleted)
              .map((comment) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border rounded-lg p-4 space-y-3 hover:shadow-md transition-shadow duration-200"
                >
                  {editingComment === comment.id ? (
                    <div className="space-y-3">
                      <Textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="min-h-[80px]"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleEditComment(comment.id)}
                          disabled={loading}
                          className="flex items-center gap-2"
                        >
                          <FiCheck className="h-4 w-4" />
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingComment(null);
                            setEditText("");
                          }}
                        >
                          <FiX className="h-4 w-4" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium text-sm text-foreground">
                              {comment.authorName || "Anonymous"}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {formatDistanceToNow(
                                new Date(comment.createdAt),
                                { addSuffix: true }
                              )}
                            </span>
                          </div>
                          <p className="text-foreground">{comment.content}</p>
                          {/* Comment Reaction Buttons */}
                          <div className="flex gap-2 mt-3">
                            <div className="relative">
                              <motion.button
                                ref={commentButtonRef}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() =>
                                  handleCommentReactionClick(comment.id)
                                }
                                onMouseEnter={() =>
                                  handleCommentMouseEnter(comment.id)
                                }
                                onMouseLeave={handleCommentMouseLeave}
                                className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm transition-all duration-200 ${
                                  getUserCommentReaction(comment.id)
                                    ? "bg-blue-100 text-blue-700 border border-blue-200"
                                    : "bg-muted text-muted-foreground hover:bg-accent"
                                }`}
                              >
                                <span className="text-sm">
                                  {getUserCommentReaction(comment.id)
                                    ? (() => {
                                        const reaction = getUserCommentReaction(
                                          comment.id
                                        );
                                        if (!reaction) return "👍";
                                        switch (reaction.reactionType) {
                                          case "like":
                                            return "👍";
                                          case "love":
                                            return "❤️";
                                          case "haha":
                                            return "😂";
                                          case "wow":
                                            return "😮";
                                          case "sad":
                                            return "😢";
                                          case "angry":
                                            return "😠";
                                          default:
                                            return "👍";
                                        }
                                      })()
                                    : "👍"}
                                </span>
                                <span className="text-xs font-medium">
                                  {getUserCommentReaction(comment.id)
                                    ? "Reacted"
                                    : "React"}
                                </span>
                              </motion.button>

                              {/* Comment Reaction Picker */}
                              <AnimatePresence>
                                {showCommentReactionPicker === comment.id && (
                                  <motion.div
                                    ref={commentReactionPickerRef}
                                    initial={{ opacity: 0, scale: 0.8, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.8, y: 10 }}
                                    onMouseEnter={() =>
                                      handleCommentMouseEnter(comment.id)
                                    }
                                    onMouseLeave={handleCommentMouseLeave}
                                    className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 z-[99999]"
                                  >
                                    <div className="bg-card border border-border rounded-2xl shadow-2xl p-2 flex items-center gap-1">
                                      {[
                                        {
                                          type: "like",
                                          emoji: "👍",
                                          label: "Like",
                                          color:
                                            "hover:bg-blue-100 dark:hover:bg-blue-900/50",
                                        },
                                        {
                                          type: "love",
                                          emoji: "❤️",
                                          label: "Love",
                                          color:
                                            "hover:bg-red-100 dark:hover:bg-red-900/50",
                                        },
                                        {
                                          type: "haha",
                                          emoji: "😂",
                                          label: "Haha",
                                          color:
                                            "hover:bg-yellow-100 dark:hover:bg-yellow-900/50",
                                        },
                                        {
                                          type: "wow",
                                          emoji: "😮",
                                          label: "Wow",
                                          color:
                                            "hover:bg-purple-100 dark:hover:bg-purple-900/50",
                                        },
                                        {
                                          type: "sad",
                                          emoji: "😢",
                                          label: "Sad",
                                          color:
                                            "hover:bg-blue-100 dark:hover:bg-blue-900/50",
                                        },
                                        {
                                          type: "angry",
                                          emoji: "😠",
                                          label: "Angry",
                                          color:
                                            "hover:bg-red-100 dark:hover:bg-red-900/50",
                                        },
                                      ].map((reaction) => (
                                        <motion.button
                                          key={reaction.type}
                                          whileHover={{ scale: 1.2, y: -3 }}
                                          whileTap={{ scale: 0.9 }}
                                          onClick={() => {
                                            const userReaction =
                                              getUserCommentReaction(
                                                comment.id
                                              );
                                            if (
                                              hasUserCommentReaction(
                                                comment.id,
                                                reaction.type
                                              ) &&
                                              userReaction
                                            ) {
                                              removeCommentReaction(
                                                userReaction.id
                                              );
                                            } else {
                                              addCommentReaction(
                                                comment.id,
                                                reaction.type
                                              );
                                            }
                                            setShowCommentReactionPicker(null);
                                          }}
                                          className={`w-10 h-10 rounded-full flex flex-col items-center justify-center text-lg transition-all duration-200 ${reaction.color} hover:shadow-lg group`}
                                          title={reaction.label}
                                        >
                                          <span className="text-lg">
                                            {reaction.emoji}
                                          </span>
                                          <span className="text-xs font-medium text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                                            {reaction.label}
                                          </span>
                                        </motion.button>
                                      ))}
                                    </div>
                                    {/* Arrow */}
                                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-card"></div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>

                            {/* Comment Reaction Breakdown */}
                            {getTotalCommentReactions(comment.id) > 0 && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                className="flex flex-wrap gap-1"
                              >
                                {[
                                  { type: "like", emoji: "👍", label: "Like" },
                                  { type: "love", emoji: "❤️", label: "Love" },
                                  { type: "haha", emoji: "😂", label: "Haha" },
                                  { type: "wow", emoji: "😮", label: "Wow" },
                                  { type: "sad", emoji: "😢", label: "Sad" },
                                  {
                                    type: "angry",
                                    emoji: "😠",
                                    label: "Angry",
                                  },
                                ].map((reaction) => {
                                  const count = getCommentReactionCount(
                                    comment.id,
                                    reaction.type
                                  );
                                  if (count === 0) return null;

                                  return (
                                    <motion.div
                                      key={reaction.type}
                                      whileHover={{ scale: 1.05 }}
                                      className="flex items-center gap-1 px-2 py-1 bg-muted rounded-full text-xs hover:bg-accent transition-colors"
                                    >
                                      <span className="text-sm">
                                        {reaction.emoji}
                                      </span>
                                      <span className="text-muted-foreground font-medium">
                                        {count}
                                      </span>
                                    </motion.div>
                                  );
                                })}
                              </motion.div>
                            )}
                          </div>
                        </div>
                        {canEditComment(comment) && (
                          <div className="flex gap-2 ml-4">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                console.log(
                                  "Edit button clicked for comment:",
                                  comment
                                ); // Debug log
                                setEditingComment(comment.id);
                                setEditText(comment.content);
                              }}
                            >
                              <FiEdit3 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveComment(comment.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <FiTrash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Replies */}
                      {(() => {
                        const commentReplies = getRepliesForComment(comment.id);
                        return (
                          commentReplies.length > 0 && (
                            <div className="ml-6 space-y-3 border-l-2 border-gray-200 pl-4">
                              {commentReplies.map((reply) => (
                                <div key={reply.id} className="space-y-2">
                                  {editingComment === reply.id ? (
                                    <div className="space-y-2">
                                      <Textarea
                                        value={editText}
                                        onChange={(e) =>
                                          setEditText(e.target.value)
                                        }
                                        className="min-h-[60px]"
                                      />
                                      <div className="flex gap-2">
                                        <Button
                                          size="sm"
                                          onClick={() =>
                                            handleEditReply(
                                              reply.id,
                                              reply.authorName,
                                              editText
                                            )
                                          }
                                          disabled={loading}
                                        >
                                          <FiCheck className="h-4 w-4" />
                                          Save
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() => {
                                            setEditingComment(null);
                                            setEditText("");
                                          }}
                                        >
                                          <FiX className="h-4 w-4" />
                                          Cancel
                                        </Button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex justify-between items-start">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="font-medium text-xs text-foreground">
                                            {reply.authorName || "Anonymous"}
                                          </span>
                                          <span className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(
                                              new Date(reply.createdAt),
                                              { addSuffix: true }
                                            )}
                                          </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                          {reply.content}
                                        </p>
                                      </div>
                                      {canEditReply(reply) && (
                                        <div className="flex gap-2 ml-4">
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => {
                                              setEditingComment(reply.id);
                                              setEditText(reply.content);
                                            }}
                                          >
                                            <FiEdit3 className="h-3 w-3" />
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() =>
                                              handleRemoveReply(reply.id)
                                            }
                                            className="text-red-600 hover:text-red-700"
                                          >
                                            <FiTrash2 className="h-3 w-3" />
                                          </Button>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )
                        );
                      })()}

                      {/* Add Reply */}
                      {replyingTo === comment.id ? (
                        <div className="ml-6 space-y-2">
                          <div className="flex gap-3">
                            <div className="flex-1">
                              <label className="text-xs font-medium text-foreground mb-1 block">
                                Your Name (optional)
                              </label>
                              <Input
                                placeholder="Enter your name..."
                                value={replyAuthor}
                                onChange={(e) => setReplyAuthor(e.target.value)}
                                className="w-full text-sm"
                                disabled={loading}
                              />
                            </div>
                          </div>
                          <Textarea
                            placeholder="Write a reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="min-h-[60px]"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleAddReply(comment.id)}
                              disabled={loading || !replyText.trim()}
                            >
                              <FiSend className="h-4 w-4" />
                              Reply
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyText("");
                                setReplyAuthor("");
                              }}
                            >
                              <FiX className="h-4 w-4" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setReplyingTo(comment.id)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          Reply
                        </Button>
                      )}
                    </>
                  )}
                </motion.div>
              ))}

            {comments.filter((c) => !c.isDeleted).length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <FiMessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No comments yet. Be the first to comment!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NewsInteractions;
