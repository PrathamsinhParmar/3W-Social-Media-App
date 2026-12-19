import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchPosts } from '../api/posts';

/**
 * Manages paginated public feed state, IntersectionObserver infinite scrolling,
 * manual refresh, and optimistic post updates.
 */
export const useInfiniteFeed = (limit = 10) => {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const sentinelRef = useRef(null);
  const inFlightRef = useRef(false);

  const loadPage = useCallback(
    async (targetPage, mode = 'initial') => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setError('');

      if (mode === 'initial') setLoading(true);
      else if (mode === 'more') setLoadingMore(true);
      else if (mode === 'refresh') setRefreshing(true);

      try {
        const data = await fetchPosts({ page: targetPage, limit });
        setPosts((prev) => {
          if (targetPage === 1) return data.posts;
          // Deduplicate in case a new post was prepended before loading the next page
          const existingIds = new Set(prev.map((p) => p._id));
          const fresh = data.posts.filter((p) => !existingIds.has(p._id));
          return [...prev, ...fresh];
        });
        setPage(data.page);
        setHasMore(data.hasMore);
      } catch (err) {
        const msg = err.response?.data?.message || 'Unable to load posts right now.';
        setError(msg);
      } finally {
        inFlightRef.current = false;
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [limit]
  );

  useEffect(() => {
    loadPage(1, 'initial');
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (!hasMore || loading || loadingMore || refreshing) return;
    loadPage(page + 1, 'more');
  }, [hasMore, loading, loadingMore, refreshing, page, loadPage]);

  const refresh = useCallback(() => {
    loadPage(1, 'refresh');
  }, [loadPage]);

  // Attach IntersectionObserver to the bottom sentinel for automatic infinite scroll
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '240px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, loadMore]);

  const prependPost = useCallback((newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  }, []);

  const updatePostById = useCallback((postId, updater) => {
    setPosts((prev) =>
      prev.map((post) => (post._id === postId ? updater(post) : post))
    );
  }, []);

  return {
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
  };
};

