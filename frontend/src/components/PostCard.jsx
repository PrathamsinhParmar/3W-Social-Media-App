import { useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import CardGiftcardRoundedIcon from '@mui/icons-material/CardGiftcardRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useAuth } from '../context/AuthContext';
import { toggleLikePost } from '../api/posts';
import { timeAgo } from '../utils/timeAgo';
import CommentSection from './CommentSection';

const PointsBadge = ({ label = '+5' }) => (
  <Box
    component="span"
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      px: 0.7,
      py: 0.1,
      borderRadius: 9999,
      bgcolor: (theme) =>
        theme.palette.mode === 'dark' ? '#FEF3C7' : theme.palette.custom.amberBg,
      border: '1px solid',
      borderColor: (theme) =>
        theme.palette.mode === 'dark' ? '#FDE68A' : theme.palette.custom.amberBorder,
      color: (theme) =>
        theme.palette.mode === 'dark' ? '#B45309' : theme.palette.custom.warningText,
      fontSize: '0.675rem',
      fontWeight: 700,
      lineHeight: 1.3,
    }}
  >
    {label}
  </Box>
);

const PostCard = ({
  post,
  onOptimisticUpdate,
  onNotify,
  onPromptAuth,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [commentsExpanded, setCommentsExpanded] = useState(false);
  const [likesDialogOpen, setLikesDialogOpen] = useState(false);
  const [popping, setPopping] = useState(false);
  const [following, setFollowing] = useState(false);
  const [expandedText, setExpandedText] = useState(false);

  const likes = post.likes || [];
  const likesCount = post.likesCount ?? likes.length;
  const commentsCount = post.commentsCount ?? (post.comments?.length || 0);

  const isLikedByMe = useMemo(() => {
    if (!user?._id) return false;
    return likes.some((like) => String(like.userId) === String(user._id));
  }, [likes, user?._id]);

  const handleLikeClick = async () => {
    if (!isAuthenticated) {
      onPromptAuth?.('Log in to like posts.');
      return;
    }

    setPopping(true);
    setTimeout(() => setPopping(false), 360);

    const previousLikes = likes;
    const previousCount = likesCount;
    const nextLiked = !isLikedByMe;

    onOptimisticUpdate?.(post._id, (current) => {
      const updatedLikes = nextLiked
        ? [
            ...(current.likes || []),
            {
              userId: user._id,
              username: user.username,
              createdAt: new Date().toISOString(),
            },
          ]
        : (current.likes || []).filter(
            (l) => String(l.userId) !== String(user._id)
          );

      return {
        ...current,
        likes: updatedLikes,
        likesCount: Math.max(
          (current.likesCount ?? 0) + (nextLiked ? 1 : -1),
          0
        ),
      };
    });

    try {
      const data = await toggleLikePost(post._id);
      onOptimisticUpdate?.(post._id, (current) => ({
        ...current,
        likes: data.likes,
        likesCount: data.likesCount,
      }));
    } catch (err) {
      onOptimisticUpdate?.(post._id, (current) => ({
        ...current,
        likes: previousLikes,
        likesCount: previousCount,
      }));
      onNotify?.(
        err.response?.data?.message || 'Could not update like. Please try again.',
        'error'
      );
    }
  };

  const handleShareClick = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Post by @${post.author?.username || 'user'}`,
          text: post.text?.slice(0, 120) || 'Check out this post!',
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        onNotify?.('Feed link copied to clipboard!', 'success');
      }
    } catch {
      // User cancelled share sheet
    }
  };

  const authorName = post.author?.username || 'Anonymous';
  const authorInitial = authorName.charAt(0).toUpperCase();
  const isLongText = Boolean(post.text && post.text.length > 220);
  const displayedText =
    isLongText && !expandedText ? `${post.text.slice(0, 220)}...` : post.text;

  return (
    <>
      <Card>
        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1 } }}>
          {/* Header row */}
          <Stack
            direction="row"
            alignItems="flex-start"
            justifyContent="space-between"
            spacing={1}
            sx={{ mb: 1 }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
              <Avatar
                src="/Profile.jxl"
                alt={authorName}
                sx={{
                  width: 38,
                  height: 38,
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  background: (theme) => theme.palette.custom.avatarGradient,
                }}
              >
                {authorInitial}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" lineHeight={1.2} noWrap>
                  {authorName}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', lineHeight: 1.25 }}
                  noWrap
                >
                  @{authorName} · {timeAgo(post.createdAt)}
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={0.25}>
              <Button
                variant={following ? 'contained' : 'outlined'}
                size="small"
                onClick={() => {
                  if (!isAuthenticated) {
                    onPromptAuth?.('Log in to follow creators.');
                    return;
                  }
                  setFollowing((prev) => !prev);
                }}
                sx={{
                  minHeight: 28,
                  px: 1.5,
                  py: 0.25,
                  fontSize: '0.75rem',
                  color: (theme) =>
                    !following && theme.palette.mode === 'dark'
                      ? theme.palette.text.primary
                      : undefined,
                  borderColor: (theme) =>
                    !following && theme.palette.mode === 'dark'
                      ? theme.palette.divider
                      : undefined,
                }}
              >
                {following ? 'Following' : 'Follow'}
              </Button>
              <IconButton
                size="small"
                aria-label="More post options"
                onClick={handleShareClick}
                sx={{ minWidth: 32, minHeight: 32, color: 'text.secondary' }}
              >
                <MoreVertRoundedIcon fontSize="small" />
              </IconButton>
            </Stack>
          </Stack>

          {/* Post text */}
          {post.text && (
            <Box sx={{ mb: post.imageUrl ? 1 : 0.75 }}>
              <Typography
                variant="body1"
                sx={{
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}
              >
                {displayedText}
              </Typography>
              {isLongText && (
                <Typography
                  component="button"
                  type="button"
                  variant="caption"
                  onClick={() => setExpandedText((prev) => !prev)}
                  sx={{
                    border: 0,
                    background: 'none',
                    p: 0,
                    mt: 0.25,
                    color: 'primary.main',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {expandedText ? 'Show less' : '.. Read more'}
                </Typography>
              )}
            </Box>
          )}

          {/* Post image */}
          {post.imageUrl && (
            <Box
              sx={{
                borderRadius: (theme) => `${theme.palette.custom.mediaRadius}px`,
                overflow: 'hidden',
                border: 1,
                borderColor: 'divider',
                mb: 1,
              }}
            >
              <img
                src={post.imageUrl}
                alt={`Post image by ${authorName}`}
                loading="lazy"
                className="post-media-image"
              />
            </Box>
          )}

          {/* Lavender reward prompt strip */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1.25,
              py: 0.55,
              my: 0.75,
              borderRadius: '8px',
              bgcolor: (theme) => theme.palette.custom.lavenderBg,
              border: '1px solid',
              borderColor: (theme) => theme.palette.custom.lavenderBorder,
            }}
          >
            <CardGiftcardRoundedIcon
              sx={{
                fontSize: 15,
                color: (theme) => theme.palette.custom.lavenderText,
              }}
            />
            <Typography
              variant="caption"
              sx={{
                color: (theme) => theme.palette.custom.lavenderText,
                fontSize: '0.73rem',
              }}
            >
              Like + Comment this post to earn <strong>+5 Pts</strong>
            </Typography>
          </Box>

          {/* Compact Action Row */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ pt: 0.25 }}
          >
            {/* Like button + clickable count + +5 badge */}
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <IconButton
                size="small"
                onClick={handleLikeClick}
                aria-label={isLikedByMe ? 'Unlike post' : 'Like post'}
                aria-pressed={isLikedByMe}
                sx={{
                  minWidth: 36,
                  minHeight: 36,
                  color: (theme) =>
                    isLikedByMe
                      ? theme.palette.custom.likedRed
                      : theme.palette.text.secondary,
                }}
              >
                {isLikedByMe ? (
                  <FavoriteRoundedIcon
                    fontSize="small"
                    className={popping ? 'heart-pop' : ''}
                  />
                ) : (
                  <FavoriteBorderRoundedIcon
                    fontSize="small"
                    className={popping ? 'heart-pop' : ''}
                  />
                )}
              </IconButton>
              <Typography
                component="button"
                type="button"
                variant="caption"
                onClick={() => likesCount > 0 && setLikesDialogOpen(true)}
                aria-label={`View ${likesCount} likes`}
                sx={{
                  border: 0,
                  background: 'none',
                  p: 0,
                  font: 'inherit',
                  fontWeight: 600,
                  color: 'text.secondary',
                  cursor: likesCount > 0 ? 'pointer' : 'default',
                  '&:hover': likesCount > 0 ? { textDecoration: 'underline' } : {},
                }}
              >
                {likesCount}
              </Typography>
              <PointsBadge label="+5" />
            </Stack>

            {/* Comment button + count + +5 badge */}
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <IconButton
                size="small"
                onClick={() => setCommentsExpanded((prev) => !prev)}
                aria-label="Toggle comments"
                aria-expanded={commentsExpanded}
                sx={{
                  minWidth: 36,
                  minHeight: 36,
                  color: commentsExpanded ? 'primary.main' : 'text.secondary',
                }}
              >
                <ChatBubbleOutlineRoundedIcon fontSize="small" />
              </IconButton>
              <Typography
                variant="caption"
                fontWeight={600}
                color="text.secondary"
              >
                {commentsCount}
              </Typography>
              <PointsBadge label="+5" />
            </Stack>

            {/* Share button */}
            <Stack direction="row" alignItems="center" spacing={0.25}>
              <IconButton
                size="small"
                onClick={handleShareClick}
                aria-label="Share post"
                sx={{ minWidth: 36, minHeight: 36, color: 'text.secondary' }}
              >
                <ShareOutlinedIcon fontSize="small" />
              </IconButton>
              <Typography
                variant="caption"
                fontWeight={600}
                color="text.secondary"
                sx={{ pr: 0.5 }}
              >
                0
              </Typography>
            </Stack>
          </Stack>
        </CardContent>

        <CommentSection
          postId={post._id}
          comments={post.comments}
          commentsCount={commentsCount}
          expanded={commentsExpanded}
          onOptimisticUpdate={onOptimisticUpdate}
          onNotify={onNotify}
          onPromptAuth={onPromptAuth}
        />
      </Card>

      {/* Likes list dialog */}
      <Dialog
        open={likesDialogOpen}
        onClose={() => setLikesDialogOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: 1.25,
          }}
        >
          <Typography variant="subtitle1" fontWeight={700}>
            Liked by ({likesCount})
          </Typography>
          <IconButton
            size="small"
            onClick={() => setLikesDialogOpen(false)}
            aria-label="Close likes dialog"
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ p: 0 }}>
          <List dense>
            {likes.map((like, idx) => (
              <ListItem key={`${like.userId}-${idx}`} sx={{ py: 0.75 }}>
                <ListItemAvatar>
                  <Avatar
                    src="/Profile.jxl"
                    alt={like.username || 'User'}
                    sx={{
                      width: 32,
                      height: 32,
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      background: (theme) => theme.palette.custom.avatarGradient,
                    }}
                  >
                    {(like.username || '?').charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={like.username}
                  primaryTypographyProps={{ fontWeight: 600 }}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PostCard;
