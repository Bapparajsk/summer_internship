import { apiRequest } from "@/lib/api-client";
import type {
    StartQuizResponse,
    SubmitAnswerInput,
    SubmitAnswerResponse,
    FinishQuizResponse,
} from "@/types/quiz-game";

export const quizGameService = {
    start: (token: string, quizId: string) =>
        apiRequest<StartQuizResponse>(
            `/quizzes/${quizId}/start`,
            {
                method: "POST",
                token,
            }
        ),

    submitAnswer: (
        token: string,
        attemptId: string,
        input: SubmitAnswerInput
    ) =>
        apiRequest<SubmitAnswerResponse>(
            `/quizzes/attempts/${attemptId}/answers`,
            {
                method: "POST",
                token,
                body: input,
            }
        ),

    finish: (token: string, attemptId: string) =>
        apiRequest<FinishQuizResponse>(
            `/quizzes/attempts/${attemptId}/finish`,
            {
                method: "POST",
                token,
            }
        ),
};