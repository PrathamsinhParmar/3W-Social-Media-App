export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_POST_TEXT_LENGTH = 1000;
export const MAX_COMMENT_LENGTH = 500;

export const validateEmail = (email) => {
  if (!email || !email.trim()) return 'Email is required.';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Enter a valid email address.';
  return '';
};

export const validateUsername = (username) => {
  const value = (username || '').trim();
  if (!value) return 'Username is required.';
  if (value.length < 3 || value.length > 20) {
    return 'Username must be between 3 and 20 characters.';
  }
  if (!/^[a-zA-Z0-9_]+$/.test(value)) {
    return 'Username can only use letters, numbers, and underscores.';
  }
  return '';
};

export const validatePassword = (password) => {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return '';
};

export const validateImageFile = (file) => {
  if (!file) return '';
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, PNG, and WebP images are supported.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image must be 5MB or smaller.';
  }
  return '';
};

