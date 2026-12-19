import api from './axios';

export const fetchPosts = async ({ page = 1, limit = 10 } = {}) => {
  const { data } = await api.get('/posts', { params: { page, limit } });
  return data.data;
};

export const createPost = async ({ text, imageFile }) => {
  const formData = new FormData();
  if (text && text.trim()) {
    formData.append('text', text.trim());
  }
  if (imageFile) {
    formData.append('image', imageFile);
  }

  const { data } = await api.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const toggleLikePost = async (postId) => {
  const { data } = await api.post(`/posts/${postId}/like`);
  return data.data;
};

export const addCommentToPost = async (postId, text) => {
  const { data } = await api.post(`/posts/${postId}/comments`, { text });
  return data.data;
};

