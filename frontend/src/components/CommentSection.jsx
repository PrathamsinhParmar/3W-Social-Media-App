import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Collapse,
  Divider,
  InputBase,
  Stack,
  Typography,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { addCommentToPost } from '../api/posts';
import { timeAgo } from '../utils/timeAgo';
import { MAX_COMMENT_LENGTH } from '../utils/validators';

const CommentSection = ({
  postId,
  comments = [],
  commentsCount = 0,
  expanded,
  onOptimisticUpdate,
  onNotify,
  onPromptAuth,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      onPromptAuth?.('Log in to comment on posts.');
      return;
    }

    const trimmed = commentText.trim();
    if (!trimmed || submitting) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticComment = {
      _id: tempId,
      userId: user._id,
      username: user.username,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const previousComments = comments;
    const previousCount = commentsCount;

    setCommentText('');
    onOptimisticUpdate?.(postId, (post) => ({
      ...post,
      comments: [...(post.comments || []), optimisticComment],
      commentsCount: (post.commentsCount || 0) + 1,
    }));

    setSubmitting(true);
    try {
      const data = await addCommentToPost(postId, trimmed);
      onOptimisticUpdate?.(postId, (post) => ({
        ...post,
        comments: (post.comments || []).map((c) =>
          c._id === tempId ? data.comment : c
        ),
        commentsCount: data.commentsCount,
      }));
    } catch (err) {
      onOptimisticUpdate?.(postId, (post) => ({
        ...post,
        comments: previousComments,
        commentsCount: previousCount,
      }));
      setCommentText(trimmed);
      onNotify?.(
        err.response?.data?.message || 'Failed to add comment.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Collapse in={expanded} timeout="auto" unmountOnExit>
      <Divider />
      <Box sx={{ bgcolor: 'background.paper', px: 1.75, pt: 1.5, pb: 1.5 }}>
        {/* Comment List */}
        {comments.length > 0 ? (
          <Stack spacing={1.5} sx={{ mb: 1.5, maxHeight: 280, overflowY: 'auto' }}>
            {comments.map((comment) => {
              const name = comment.username || 'user';
              const initial = name.charAt(0).toUpperCase();
              return (
                <Stack
                  key={comment._id}
                  direction="row"
                  spacing={1.25}
                  alignItems="flex-start"
                >
                  <Avatar
                    src="/Profile.jxl"
                    alt={name}
                    sx={{
                      width: 34,
                      height: 34,
                      fontSize: '0.825rem',
                      fontWeight: 700,
                      background: (theme) => theme.palette.custom.avatarGradient,
                      mt: 0.2,
                    }}
                  >
                    {initial}
                  </Avatar>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack
                      direction="row"
                      alignItems="baseline"
                      spacing={0.75}
                      flexWrap="wrap"
                    >
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        fontSize="0.85rem"
                        color="text.primary"
                      >
                        {name}
                      </Typography>
                      <Typography
                        variant="caption"
                        fontSize="0.78rem"
                        color="text.secondary"
                      >
                        @{name}
                      </Typography>
                    </Stack>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'block', fontSize: '0.72rem', lineHeight: 1.3 }}
                    >
                      {timeAgo(comment.createdAt)}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.primary"
                      sx={{
                        mt: 0.4,
                        fontSize: '0.86rem',
                        lineHeight: 1.45,
                        wordBreak: 'break-word',
                      }}
                    >
                      {comment.text}
                    </Typography>
                  </Box>
                </Stack>
              );
            })}
          </Stack>
        ) : (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 1.5, fontSize: '0.8rem' }}
          >
            No comments yet. Start the conversation!
          </Typography>
        )}

        <Divider sx={{ mb: 1.25 }} />

        {/* Pill Input + Solid Blue Send Button */}
        <Stack
          component="form"
          onSubmit={handleSubmit}
          direction="row"
          spacing={1}
          alignItems="center"
        >
          <Box
            sx={{
              flex: 1,
              bgcolor: (theme) => theme.palette.custom.inputBg,
              borderRadius: 9999,
              px: 2,
              py: 0.65,
              border: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <InputBase
              fullWidth
              placeholder={
                isAuthenticated
                  ? 'Write a comment...'
                  : 'Log in to write a comment...'
              }
              value={commentText}
              onFocus={() => {
                if (!isAuthenticated) {
                  onPromptAuth?.('Log in to comment on posts.');
                }
              }}
              onChange={(e) => {
                if (e.target.value.length <= MAX_COMMENT_LENGTH) {
                  setCommentText(e.target.value);
                }
              }}
              disabled={submitting}
              inputProps={{
                'aria-label': 'Write a comment',
                maxLength: MAX_COMMENT_LENGTH,
              }}
              sx={{
                fontSize: '0.85rem',
                color: 'text.primary',
                '& input::placeholder': {
                  color: 'text.secondary',
                  opacity: 1,
                },
              }}
            />
          </Box>

          <Button
            type="submit"
            variant="contained"
            disabled={!commentText.trim() || submitting}
            sx={{
              minHeight: 38,
              px: 2.5,
              borderRadius: 9999,
              fontSize: '0.825rem',
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            {submitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              'Send'
            )}
          </Button>
        </Stack>
      </Box>
    </Collapse>
  );
};

export default CommentSection;
