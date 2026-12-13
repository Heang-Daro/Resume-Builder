const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (email) => {
  const trimmed = email.trim();
  return EMAIL_REGEX.test(trimmed);
};