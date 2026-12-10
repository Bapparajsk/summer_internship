import { apiRequest } from "@/lib/api-client";
import type { WeeklyQuizActivityResponse } from "@/types/activity";

export const activityService = {
    getWeeklyActivity: (token: string) =>
        apiRequest<WeeklyQuizActivityResponse>(
            "/me/activity/weekly",
            { token }
        ),
};