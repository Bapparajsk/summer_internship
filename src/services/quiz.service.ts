import { apiRequest } from "@/lib/api-client";
import type { QuizListResponse } from "@/types/quiz";

export type GetQuizzesParams = {
    limit?: number;
    cursor?: string;
    difficulty?: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
    completed?: boolean;
    completion_status?: "COMPLETED" | "UNCOMPLETED";
};

export const quizService = {
    getQuizzes: (
        token: string,
        params?: GetQuizzesParams
    ) => {
        const query = new URLSearchParams();

        if (params?.limit) query.set("limit", String(params.limit));
        if (params?.cursor) query.set("cursor", params.cursor);
        if (params?.difficulty) query.set("difficulty", params.difficulty);
        if (params?.completed !== undefined) query.set("completed", String(params.completed));
        if (params?.completion_status) query.set("completion_status", params.completion_status);

        const queryString = query.toString();

        return apiRequest<QuizListResponse>(
            `/quizzes${queryString ? `?${queryString}` : ""}`,
            { token }
        );
    },
};