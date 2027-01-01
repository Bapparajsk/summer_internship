import { apiRequest } from "@/lib/api-client";
import type { AchievementStatsResponse, TopUsersResponse, UpdateUserInput, UpdateUserResponse, User } from "@/types/user";
import type { QuizHistoryResponse } from "@/types/quiz";

export type GetQuizHistoryParams = {
  limit?: number;
  cursor?: string;
};


export const userService = {
  getMe: (token: string) =>
    apiRequest<User>("/me", { token }),

  getTopUsers: (token: string) =>
    apiRequest<TopUsersResponse>("/users/top-3", { token }),

  getAchievementStats: (token: string) =>
    apiRequest<AchievementStatsResponse>("/me/achievement-stats", { token }),

  getQuizHistory: (token: string, params?: GetQuizHistoryParams) => {
    const query = new URLSearchParams();

    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.cursor) query.set("cursor", params.cursor);

    const queryString = query.toString();

    return apiRequest<QuizHistoryResponse>(
      `/me/quiz-history${queryString ? `?${queryString}` : ""}`,
      { token }
    ).then((response) => ({
      ...response,
      data: response.data.map((item) => {
        const quiz = item.quiz ?? {};
        const totalQuestions =
          item.totalQuestions ?? quiz._count?.questions ?? 0;
        const answered = item.answered ?? (item.correct ?? 0) + (item.incorrect ?? 0);
        return {
          attemptId: item.attemptId ?? item.id,
          quizId: item.quizId ?? quiz.id,
          title: item.title ?? quiz.title ?? "Untitled quiz",
          chapter: item.chapter ?? quiz.chapter,
          description: item.description ?? quiz.description,
          difficulty: item.difficulty ?? quiz.difficulty,
          quizPoint: quiz.point ?? 0,
          duration: item.duration ?? quiz.duration,
          subject: item.subject ?? quiz.subject,
          status: item.status ?? "COMPLETED",
          score: item.isFirstAttempt === false ? 0 : (item.score ?? 0),
          correct: item.correct ?? 0,
          incorrect: item.incorrect ?? 0,
          accuracy: item.accuracy ?? 0,
          answered,
          totalQuestions,
          notAttempted:
            item.notAttempted ?? Math.max(0, totalQuestions - answered),
          isFirstAttempt: item.isFirstAttempt,
          startedAt: item.startedAt,
          completedAt: item.completedAt ?? null,
        };
      }),
    }));
  },

  updateMe: (token: string, input: UpdateUserInput) =>
    apiRequest<UpdateUserResponse>("/me/update", {
      method: "PATCH",
      token,
      body: input,
    }),
};