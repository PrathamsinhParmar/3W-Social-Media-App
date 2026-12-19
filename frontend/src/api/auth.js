import api from './axios';

export const signupUser = async ({ username, email, password }) => {
  const { data } = await api.post('/auth/signup', { username, email, password });
  return data.data;
};

export const loginUser = async ({ email, password }) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data.data;
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get('/auth/me');
  return data.data;
};

