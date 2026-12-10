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

        onSuccess: () => {
            // Refresh quiz-related data after the attempt is committed.
            queryClient.invalidateQueries({
                queryKey: [queryKeys.quiz_game.all, queryKeys.activityKeys.weekly()],
            });

            // Also invalidate user progress/stats if those are cached.
        },
    });
}