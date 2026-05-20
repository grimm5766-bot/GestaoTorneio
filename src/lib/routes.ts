import type { ProfileRole } from "@/types/database";

export function routeForRole(role: ProfileRole | null) {
  if (role === "court_1") return "/quadra/1";
  if (role === "court_2") return "/quadra/2";
  return "/admin";
}
