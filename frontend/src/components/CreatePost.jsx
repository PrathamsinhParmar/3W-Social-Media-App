import { forwardRef, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import SentimentSatisfiedAltOutlinedIcon from '@mui/icons-material/SentimentSatisfiedAltOutlined';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useAuth } from '../context/AuthContext';
import { createPost } from '../api/posts';
import {
  MAX_POST_TEXT_LENGTH,
  validateImageFile,
} from '../utils/validators';

const QUICK_EMOJIS = ['😊', '🔥', '🎉', '❤️', '👏'];

const CreatePost = forwardRef(({ onPostCreated, onNotify, onPromptAuth }, ref) => {
  const { isAuthenticated } = useAuth();
  const [text, setText] = useState('');
  const [mode, setMode] = useState('all'); // 'all' | 'promotions'
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef(null);
  const textFieldRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      onNotify?.(validationError, 'error');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl('');
  };

  const handleInsertEmoji = () => {
    if (!isAuthenticated) {
      onPromptAuth?.('Log in to create a post.');
      return;
    }
    const nextEmoji = QUICK_EMOJIS[text.length % QUICK_EMOJIS.length];
    if (text.length + nextEmoji.length <= MAX_POST_TEXT_LENGTH) {
      setText((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${nextEmoji} `);
      textFieldRef.current?.focus();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      onPromptAuth?.('Log in to publish a post.');
      return;
    }

    const trimmed = text.trim();
    if (!trimmed && !imageFile) return;

    setSubmitting(true);
    try {
      const data = await createPost({ text: trimmed, imageFile });
      setText('');
      handleRemoveImage();
      onPostCreated?.(data.post);
      onNotify?.('Post published!', 'success');
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to publish post.';
      onNotify?.(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const isEmpty = text.trim().length === 0 && !imageFile;

  return (
    <Card ref={ref}>
      <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.5 } }}>
        <Box component="form" onSubmit={handleSubmit}>
          {/* Header row: Create Post + Segmented Toggle */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 1.25 }}
          >
            <Typography variant="h6" fontSize="1.55rem" fontWeight={700}>
              Create Post
            </Typography>

            <Box
              sx={{
                display: 'inline-flex',
                bgcolor: (theme) => theme.palette.custom.inputBg,
                border: 1,
                borderColor: 'divider',
                borderRadius: 9999,
                p: 0.35,
              }}
            >
              <Button
                size="small"
                onClick={() => setMode('all')}
                sx={{
                  minHeight: 28,
                  px: 1.5,
                  py: 0.25,
                  fontSize: '0.75rem',
                  borderRadius: 9999,
                  bgcolor: (theme) =>
                    mode === 'all'
                      ? theme.palette.mode === 'dark'
                        ? theme.palette.primary.light
                        : theme.palette.primary.main
                      : 'transparent',
                  border: '1px solid',
                  borderColor: (theme) =>
                    mode === 'all' ? theme.palette.primary.main : 'transparent',
                  color: (theme) =>
                    mode === 'all'
                      ? theme.palette.common.white
                      : theme.palette.text.secondary,
                  '&:hover': {
                    bgcolor: (theme) =>
                      mode === 'all'
                        ? theme.palette.mode === 'dark'
                          ? theme.palette.primary.light
                          : theme.palette.primary.dark
                        : 'action.hover',
                  },
                }}
              >
                All Posts
              </Button>
              <Button
                size="small"
                onClick={() => setMode('promotions')}
                sx={{
                  minHeight: 28,
                  px: 1.5,
                  py: 0.25,
                  fontSize: '0.75rem',
                  borderRadius: 9999,
                  bgcolor: (theme) =>
                    mode === 'promotions'
                      ? theme.palette.mode === 'dark'
                        ? theme.palette.primary.light
                        : theme.palette.primary.main
                      : 'transparent',
                  border: '1px solid',
                  borderColor: (theme) =>
                    mode === 'promotions' ? theme.palette.primary.main : 'transparent',
                  color: (theme) =>
                    mode === 'promotions'
                      ? theme.palette.common.white
                      : theme.palette.text.secondary,
                  '&:hover': {
                    bgcolor: (theme) =>
                      mode === 'promotions'
                        ? theme.palette.mode === 'dark'
                          ? theme.palette.primary.light
                          : theme.palette.primary.dark
                        : 'action.hover',
                  },
                }}
              >
                Promotions
              </Button>
            </Box>
          </Stack>

          {/* Amber bonus points banner */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1.25,
              py: 0.65,
              mb: 1.25,
              borderRadius: '10px',
              bgcolor: (theme) => theme.palette.custom.amberBg,
              border: '1px solid',
              borderColor: (theme) => theme.palette.custom.amberBorder,
            }}
          >
            <StarRoundedIcon
              sx={{
                fontSize: 16,
                color: (theme) => theme.palette.custom.amberPillBg,
              }}
            />
            <Typography
              variant="caption"
              fontWeight={600}
              sx={{
                color: (theme) =>
                  theme.palette.mode === 'dark'
                    ? theme.palette.text.primary
                    : theme.palette.custom.warningText,
              }}
            >
              First post of the day gets +100 Points!
            </Typography>
          </Box>

          {/* Clean multiline input */}
          <TextField
            inputRef={textFieldRef}
            variant="standard"
            fullWidth
            multiline
            minRows={2}
            maxRows={5}
            placeholder={
              isAuthenticated
                ? "What's on your mind?"
                : 'Log in to share a thought or photo...'
            }
            value={text}
            onFocus={() => {
              if (!isAuthenticated) {
                textFieldRef.current?.blur();
                onPromptAuth?.('Log in to create a post.');
              }
            }}
            onChange={(e) => {
              if (e.target.value.length <= MAX_POST_TEXT_LENGTH) {
                setText(e.target.value);
              }
            }}
            disabled={submitting}
            InputProps={{
              disableUnderline: false,
              sx: {
                fontSize: '0.9rem',
                pb: 0.75,
                '&:before': {
                  borderBottomColor: 'divider',
                },
              },
            }}
            inputProps={{
              'aria-label': 'Post text',
              maxLength: MAX_POST_TEXT_LENGTH,
            }}
          />

          {/* Live image preview */}
          {previewUrl && (
            <Box
              sx={{
                position: 'relative',
                mt: 1.25,
                borderRadius: (theme) => `${theme.palette.custom.mediaRadius}px`,
                overflow: 'hidden',
                border: 1,
                borderColor: 'divider',
              }}
            >
              <img
                src={previewUrl}
                alt="Selected upload preview"
                className="post-media-image"
              />
              <IconButton
                size="small"
                onClick={handleRemoveImage}
                aria-label="Remove selected image"
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  bgcolor: 'rgba(17, 24, 39, 0.72)',
                  color: 'common.white',
                  minWidth: 32,
                  minHeight: 32,
                  '&:hover': {
                    bgcolor: 'rgba(17, 24, 39, 0.9)',
                  },
                }}
              >
                <CloseRoundedIcon fontSize="small" />
              </IconButton>
            </Box>
          )}

          {/* Action toolbar */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mt: 1 }}
          >
            <Stack direction="row" alignItems="center" spacing={0.25}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={handleImageSelect}
              />

              <Tooltip title="Add image (JPG, PNG, WebP, max 5MB)">
                <span>
                  <IconButton
                    size="small"
                    color="primary"
                    aria-label="Add image to post"
                    disabled={submitting}
                    onClick={() => {
                      if (!isAuthenticated) {
                        onPromptAuth?.('Log in to upload an image.');
                        return;
                      }
                      fileInputRef.current?.click();
                    }}
                  >
                    <ImageOutlinedIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>

              <Tooltip title="Add emoji">
                <span>
                  <IconButton
                    size="small"
                    color="primary"
                    aria-label="Add emoji"
                    disabled={submitting}
                    onClick={handleInsertEmoji}
                  >
                    <SentimentSatisfiedAltOutlinedIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>

              <Tooltip title="Poll (coming soon)">
                <span>
                  <IconButton
                    size="small"
                    color="primary"
                    aria-label="Create poll"
                    onClick={() => onNotify?.('Polls are coming soon!', 'info')}
                  >
                    <BarChartRoundedIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>

              <Button
                size="small"
                startIcon={<CampaignOutlinedIcon fontSize="small" />}
                onClick={() =>
                  onNotify?.('Promotions are available for verified creators.', 'info')
                }
                sx={{
                  minHeight: 32,
                  px: 1,
                  fontSize: '0.78rem',
                  color: (theme) =>
                    theme.palette.mode === 'dark'
                      ? theme.palette.text.primary
                      : theme.palette.primary.main,
                }}
              >
                Promote
              </Button>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1}>
              {text.length > 0 && (
                <Typography
                  variant="caption"
                  color={
                    text.length > MAX_POST_TEXT_LENGTH * 0.9
                      ? 'warning.main'
                      : 'text.secondary'
                  }
                >
                  {text.length}/{MAX_POST_TEXT_LENGTH}
                </Typography>
              )}

              <Button
                type="submit"
                variant="contained"
                size="small"
                disabled={isEmpty || submitting}
                endIcon={
                  submitting ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : null
                }
                sx={{
                  minHeight: 34,
                  px: 2.5,
                  fontSize: '0.825rem',
                }}
              >
                {submitting ? 'Posting...' : 'Post'}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
});

CreatePost.displayName = 'CreatePost';

export default CreatePost;
