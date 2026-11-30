import { useAuth } from "@clerk/expo";
import { useMutation } from "@tanstack/react-query";

import { quizGameService } from "@/services/quiz-game.service";
import type { SubmitAnswerInput } from "@/types/quiz-game";

type Variables = {
    attemptId: string;
    answer: SubmitAnswerInput;
};

export function useSubmitAnswer() {
    const { getToken } = useAuth();

    return useMutation({
        mutationFn: async ({ attemptId, answer }: Variables) => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            return quizGameService.submitAnswer(
                token,
                attemptId,
                answer
            );
        },

        retry: false,
    });
}