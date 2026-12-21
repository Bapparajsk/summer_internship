import { apiRequest } from "@/lib/api-client";
import type { AchievementStatsResponse, UpdateUserInput, UpdateUserResponse, User } from "@/types/user";


export const userService = {
  getMe: (token: string) =>
    apiRequest<User>("/me", { token }),

  getAchievementStats: (token: string) =>
    apiRequest<AchievementStatsResponse>("/me/achievement-stats", { token }),

  updateMe: (token: string, input: UpdateUserInput) =>
    apiRequest<UpdateUserResponse>("/me/update", {
      method: "PATCH",
      token,
      body: input,
    }),
};