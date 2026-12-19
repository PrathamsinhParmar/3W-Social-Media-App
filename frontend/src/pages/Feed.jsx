import { useCallback, useMemo, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import PostSkeleton from '../components/PostSkeleton';
import EmptyState from '../components/EmptyState';
import BottomNav from '../components/BottomNav';
import { useInfiniteFeed } from '../hooks/useInfiniteFeed';

const FILTER_TABS = [
  { id: 'all', label: 'All Post' },
  { id: 'for-you', label: 'For You' },
  { id: 'most-liked', label: 'Most Liked' },
  { id: 'most-commented', label: 'Most Commented' },
];

const Feed = () => {
  const {
    posts,
    hasMore,
    loading,
    loadingMore,
    refreshing,
    error,
    sentinelRef,
    loadMore,
    refresh,
    prependPost,
    updatePostById,
  } = useInfiniteFeed(10);

  const composerRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info',
  });
  const [authPrompt, setAuthPrompt] = useState({
    open: false,
    message: '',
  });

  const handleNotify = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const handlePromptAuth = useCallback((message) => {
    setAuthPrompt({
      open: true,
      message: message || 'Please log in to continue.',
    });
  }, []);

  const scrollToComposer = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const textarea = composerRef.current?.querySelector('textarea');
    if (textarea) {
      setTimeout(() => textarea.focus(), 250);
    }
  }, []);

  const displayedPosts = useMemo(() => {
    if (activeFilter === 'most-liked') {
      return [...posts].sort(
        (a, b) => (b.likesCount ?? 0) - (a.likesCount ?? 0)
      );
    }
    if (activeFilter === 'most-commented') {
      return [...posts].sort(
        (a, b) => (b.commentsCount ?? 0) - (a.commentsCount ?? 0)
      );
    }
    return posts;
  }, [posts, activeFilter]);

  return (
    <>
      <main className="feed-container">
        {/* Composer */}
        <CreatePost
          ref={composerRef}
          onPostCreated={prependPost}
          onNotify={handleNotify}
          onPromptAuth={handlePromptAuth}
        />

        {/* Filter Pills + Refresh button */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
          <Box className="filter-chips-scroll" sx={{ flex: 1 }}>
            {FILTER_TABS.map((tab) => {
              const selected = activeFilter === tab.id;
              return (
                <Chip
                  key={tab.id}
                  label={tab.label}
                  clickable
                  onClick={() => setActiveFilter(tab.id)}
                  sx={{
                    height: 32,
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    borderRadius: 9999,
                    bgcolor: (theme) =>
                      selected
                        ? theme.palette.mode === 'dark'
                          ? theme.palette.primary.light
                          : theme.palette.primary.main
                        : theme.palette.background.paper,
                    color: selected ? 'common.white' : 'text.primary',
                    border: '1px solid',
                    borderColor: selected ? 'primary.main' : 'divider',
                    '&:hover': {
                      bgcolor: (theme) =>
                        selected
                          ? theme.palette.mode === 'dark'
                            ? theme.palette.primary.light
                            : theme.palette.primary.dark
                          : 'action.hover',
                    },
                  }}
                />
              );
            })}
          </Box>

          <Tooltip title="Refresh feed">
            <span>
              <IconButton
                size="small"
                onClick={refresh}
                disabled={refreshing || loading}
                aria-label="Refresh feed"
                sx={{
                  bgcolor: 'background.paper',
                  border: 1,
                  borderColor: 'divider',
                  minWidth: 34,
                  minHeight: 34,
                }}
              >
                {refreshing ? (
                  <CircularProgress size={16} />
                ) : (
                  <RefreshRoundedIcon fontSize="small" />
                )}
              </IconButton>
            </span>
          </Tooltip>
        </Stack>

        {/* Feed error banner */}
        {error && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={refresh}>
                Retry
              </Button>
            }
            sx={{ borderRadius: 3 }}
          >
            {error}
          </Alert>
        )}

        {/* Posts list / skeleton / empty state */}
        {loading ? (
          <PostSkeleton count={3} />
        ) : displayedPosts.length === 0 ? (
          <EmptyState onCreateClick={scrollToComposer} />
        ) : (
          <Stack spacing={1.25}>
            {displayedPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onOptimisticUpdate={updatePostById}
                onNotify={handleNotify}
                onPromptAuth={handlePromptAuth}
              />
            ))}
          </Stack>
        )}

        {/* Infinite scroll sentinel & Load More fallback */}
        {!loading && displayedPosts.length > 0 && (
          <Box
            ref={sentinelRef}
            sx={{
              py: 1.5,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
            }}
          >
            {hasMore ? (
              <Button
                variant="outlined"
                size="small"
                onClick={loadMore}
                disabled={loadingMore}
                startIcon={
                  loadingMore ? <CircularProgress size={14} color="inherit" /> : null
                }
              >
                {loadingMore ? 'Loading more...' : 'Load more posts'}
              </Button>
            ) : (
              <Typography variant="caption" color="text.secondary">
                You&apos;re all caught up!
              </Typography>
            )}
          </Box>
        )}
      </main>

      {/* Mobile bottom navigation */}
      <BottomNav
        onCreateClick={scrollToComposer}
        onPromptAuth={handlePromptAuth}
      />

      {/* Guest auth prompt dialog */}
      <Dialog
        open={authPrompt.open}
        onClose={() => setAuthPrompt((prev) => ({ ...prev, open: false }))}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle fontWeight={700}>Sign in required</DialogTitle>
        <DialogContent>
          <Typography variant="body2">{authPrompt.message}</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => setAuthPrompt((prev) => ({ ...prev, open: false }))}
            color="inherit"
          >
            Cancel
          </Button>
          <Button component={RouterLink} to="/signup" variant="outlined">
            Sign up
          </Button>
          <Button component={RouterLink} to="/login" variant="contained">
            Log in
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Feed;
