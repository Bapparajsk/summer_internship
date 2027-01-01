import { useAuth } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { quizGameService } from "@/services/quiz-game.service";
import type { WeeklyQuizActivityResponse } from "@/types/activity";
import type {
    AchievementStatsResponse,
    User,
    UserAchievementStats,
} from "@/types/user";
import { queryKeys } from "../queries/query-keys";

const getLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const getNormalizedAchievementStats = (
    response: AchievementStatsResponse | undefined
): UserAchievementStats | undefined => {
    if (!response) return undefined;
    if ("achievement_stats" in response) return response.achievement_stats;
    if ("achievementStats" in response) return response.achievementStats;
    if ("data" in response) return response.data;
    return response as UserAchievementStats;
};

const updateAchievementStats = (
    oldStats: AchievementStatsResponse | undefined,
    streak: number
): AchievementStatsResponse | undefined => {
    const stats = getNormalizedAchievementStats(oldStats);
    if (!oldStats || !stats) return oldStats;

    const nextStats: UserAchievementStats = {
        ...stats,
        streak,
        longestStreak: Math.max(stats.longestStreak ?? 0, streak),
    };

    if ("achievement_stats" in oldStats) {
        return { ...oldStats, achievement_stats: nextStats };
    }
    if ("achievementStats" in oldStats) {
        return { ...oldStats, achievementStats: nextStats };
    }
    if ("data" in oldStats) {
        return { ...oldStats, data: nextStats };
    }
    return nextStats;
};

export function useFinishQuiz() {
    const { getToken } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (attemptId: string) => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            return quizGameService.finish(token, attemptId);
        },

        retry: false,

        onSuccess: (result) => {
            if (result.status === "COMPLETED") {
                const today = getLocalDate(new Date());
                let firstQuizToday = true;

                queryClient.setQueryData<WeeklyQuizActivityResponse>(
                    queryKeys.activityKeys.weekly(),
                    (oldActivity) => {
                        const weeklyActivity = oldActivity?.weeklyActivity ?? [];
                        const todayActivity = weeklyActivity.find(
                            (activity) => activity.date === today
                        );
                        firstQuizToday = (todayActivity?.count ?? 0) === 0;

                        return {
                            weeklyActivity: weeklyActivity.some(
                                (activity) => activity.date === today
                            )
                                ? weeklyActivity.map((activity) =>
                                    activity.date === today
                                        ? { ...activity, count: activity.count + 1 }
                                        : activity
                                )
                                : [
                                    ...weeklyActivity,
                                    { date: today, count: 1 },
                                ],
                        };
                    }
                );

                queryClient.setQueryData<User>(
                    queryKeys.user.me(),
                    (oldUser) => {
                        if (!oldUser?.quiz_explorer) return oldUser;

                        const previousSolved = Math.max(0, oldUser.quiz_explorer.solved);
                        const newSolved = previousSolved + 1;
                        const previousAccuracy = Math.max(
                            0,
                            Math.min(100, oldUser.quiz_explorer.accuracy)
                        );
                        const newAccuracy =
                            (previousAccuracy * previousSolved + result.accuracy) /
                            newSolved;

                        return {
                            ...oldUser,
                            quiz_explorer: {
                                ...oldUser.quiz_explorer,
                                solved: newSolved,
                                accuracy: newAccuracy,
                                currentXP:
                                    oldUser.quiz_explorer.currentXP +
                                    Math.max(0, result.score),
                            },
                        };
                    }
                );

                if (firstQuizToday) {
                    const yesterdayDate = new Date();
                    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
                    const yesterday = getLocalDate(yesterdayDate);
                    const weeklyActivity =
                        queryClient.getQueryData<WeeklyQuizActivityResponse>(
                            queryKeys.activityKeys.weekly()
                        )?.weeklyActivity;
                    const completedYesterday =
                        (weeklyActivity?.find(
                            (activity) => activity.date === yesterday
                        )?.count ?? 0) > 0;

                    const currentStats =
                        queryClient.getQueryData<AchievementStatsResponse>(
                            queryKeys.user.achievementStats()
                        );
                    const normalizedStats =
                        getNormalizedAchievementStats(currentStats);
                    const nextStreak = completedYesterday
                        ? (normalizedStats?.streak ?? 0) + 1
                        : 1;

                    queryClient.setQueryData<AchievementStatsResponse>(
                        queryKeys.user.achievementStats(),
                        (oldStats) => updateAchievementStats(oldStats, nextStreak)
                    );
                }
            }

            // Refresh quiz-related data after the attempt is committed.
            void Promise.all([
                queryClient.invalidateQueries({
                    queryKey: queryKeys.quiz_game.all,
                }),
            ]);
        },
    });
}