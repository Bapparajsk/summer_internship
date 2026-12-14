import { apiRequest } from "@/lib/api-client";
import type { SubjectProgressResponse } from "@/types/subject-progress";

export const subjectProgressService = {
    getSubjectProgress: (token: string) =>
        apiRequest<SubjectProgressResponse>("/me/subject-progress", { token }),
};
