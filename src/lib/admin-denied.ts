// Returned by admin-only server actions when the caller has no valid admin session.
// Server actions are public endpoints: hiding the admin page does not protect them.
export const ADMIN_DENIED = {
  success: false,
  error: "Admin session expired. Please sign in again.",
};
