import { useAuth } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { userService } from "@/services/user.service";
import type { AchievementStatsResponse, UserAchievementStats } from "@/types/user";
import { queryKeys } from "./query-keys";

const normalizeAchievementStats = (
    response: AchievementStatsResponse,
): UserAchievementStats | null => {
    if ("achievement_stats" in response && response.achievement_stats) {
        return response.achievement_stats;
    }

    if ("achievementStats" in response && response.achievementStats) {
        return response.achievementStats;
    }

    if ("data" in response && response.data) {
        return response.data;
    }

    if (
        "streak" in response ||
        "achievements" in response ||
        "rank" in response ||
        "longestStreak" in response
    ) {
        return response as UserAchievementStats;
    }

    return null;
};

export function useAchievementStats() {
    const { getToken, isLoaded, isSignedIn } = useAuth();

    return useQuery({
        queryKey: queryKeys.user.achievementStats(),

        queryFn: async () => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            return userService.getAchievementStats(token);
        },

        select: normalizeAchievementStats,
        enabled: isLoaded && !!isSignedIn,
        staleTime: 5 * 60 * 1000,
    });
}
