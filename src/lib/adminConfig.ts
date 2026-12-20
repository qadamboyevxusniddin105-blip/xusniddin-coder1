/**
 * Google accounts allowed into the admin panel.
 * Keep this list in sync with isAdmin() in firestore.rules — the rules are
 * what actually protect the data; this list only decides what the UI shows.
 */
export const ADMIN_EMAILS = ['qadamboyevxusniddin105@gmail.com', 'djjxjxjxjxhd7dux@gmail.com'];

export const isAdminEmail = (email?: string | null) =>
  !!email && ADMIN_EMAILS.includes(email.toLowerCase());
