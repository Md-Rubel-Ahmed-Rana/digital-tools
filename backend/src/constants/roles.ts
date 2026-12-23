export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  GUEST: "guest",
  SUPER_ADMIN: "super_admin",
  MODERATOR: "moderator",
};

export type IRoles = (typeof ROLES)[keyof typeof ROLES];
