import { useAuth } from "@clerk/expo";
import { useMutation } from "@tanstack/react-query";

import { quizGameService } from "@/services/quiz-game.service";

export function useStartQuiz() {
    const { getToken } = useAuth();

    return useMutation({
        mutationFn: async (quizId: string) => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            return quizGameService.start(token, quizId);
        },
        retry: false,
    });
}