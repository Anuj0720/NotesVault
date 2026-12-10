// Basic format check for instant client-side feedback. The backend is the
// source of truth and re-validates on every request.
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
