import { useAuth } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { quizGameService } from "@/services/quiz-game.service";
import { queryKeys } from "../queries/query-keys";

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

        onSuccess: async () => {
            // Refresh quiz-related data after the attempt is committed.
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: queryKeys.quiz_game.all,
                }),
                queryClient.invalidateQueries({
                    queryKey: queryKeys.activityKeys.weekly(),
                }),
                queryClient.invalidateQueries({
                    queryKey: queryKeys.user.achievementStats(),
                }),
                queryClient.invalidateQueries({
                    queryKey: queryKeys.user.quizHistory(),
                }),
                queryClient.invalidateQueries({
                    queryKey: queryKeys.user.me(),
                }),
            ]);
        },
    });
}