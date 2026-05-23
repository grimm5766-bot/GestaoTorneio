import type { ProfileRole } from "@/types/database";

export function routeForRole(role: ProfileRole | null) {
  if (role === "admin") return "/admin";
  return "/quadra/1";
}
