export const queryKeys = {
    user: {
        all: ["user"] as const,
        me: () => [...queryKeys.user.all, "me"] as const,
        topUsers: () => [...queryKeys.user.all, "top-3"] as const,
        achievementStats: () => [...queryKeys.user.all, "achievement-stats"] as const,
        quizHistory: () => [...queryKeys.user.all, "quiz-history"] as const,
    },

    quizzes: {
        all: ["quizzes"] as const,

        lists: () => [...queryKeys.quizzes.all, "list"] as const,

        list: (params?: {
            limit?: number;
            cursor?: string;
            subject_id?: string;
            difficulty?: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
            completion_status?: "COMPLETED" | "UNCOMPLETED";
        }) =>
            [...queryKeys.quizzes.lists(), params] as const,

        details: () => [...queryKeys.quizzes.all, "detail"] as const,

        detail: (id: string) => [...queryKeys.quizzes.details(), id] as const,
    },

    quiz_game: {
        all: ["quiz-game"] as const,
        attempt: (attemptId: string) =>
            [...queryKeys.quiz_game.all, attemptId] as const,
    },

    rooms: {
        all: ["rooms"] as const,
        detail: (id: string) =>
            ["rooms", "detail", id] as const,
    },

    activityKeys: {
        all: ["activity"] as const,

        weekly: () => [...queryKeys.activityKeys.all, "weekly"] as const,
    },

    subjectProgress: {
        all: ["subject-progress"] as const,
    },

    subjects: {
        all: ["subjects"] as const,
    },
};