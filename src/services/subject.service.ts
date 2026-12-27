import { apiRequest } from "@/lib/api-client";
import type { QuizSubjectsResponse } from "@/types/quiz";

export const subjectService = {
    getSubjects: (token: string) =>
        apiRequest<QuizSubjectsResponse>("/me/subjects", { token }),
};