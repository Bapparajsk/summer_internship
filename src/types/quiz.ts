export type QuizDifficulty = "EASY" | "MEDIUM" | "HARD" | "EXPERT";
export type QuizStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type QuizSubject = {
    id: string;
    name: string;
    slug: string,
    icon?: string | null,
    color?: string | null
}

export type QuizSubjectsResponse = {
    data: QuizSubject[];
};

export type QuizListItem = {
    id: string;
    title: string;
    chapter: string;
    description: string;
    difficulty: QuizDifficulty;
    icon: string;
    duration: number;
    status: QuizStatus;
    subject: QuizSubject;
    randomize_quiz: boolean;
    randomize_quiz_question: boolean;
    point: number;
    show_correct_answers: boolean;
    isCompleted: boolean;
    createdAt: string;
    updatedAt: string;
    _count: {
        questions: number;
    };
};

export type QuizPagination = {
    limit: number;
    hasNext: boolean;
    nextCursor: string | null;
};

export type QuizListResponse = {
    data: QuizListItem[];
    pagination: QuizPagination;
};

export type QuizHistoryStatus = "COMPLETED" | "IN_PROGRESS" | "ABANDONED";

export type QuizHistoryItem = {
    id?: string;
    attemptId: string;
    quizId?: string;
    quiz?: Partial<QuizListItem>;
    title?: string;
    chapter?: string;
    description?: string;
    difficulty?: QuizDifficulty;
    quizPoint?: number;
    icon?: string;
    duration?: number;
    subject?: QuizSubject;
    status: QuizHistoryStatus;
    score: number;
    correct: number;
    incorrect: number;
    accuracy: number;
    answered: number;
    totalQuestions: number;
    notAttempted?: number;
    isFirstAttempt?: boolean;
    startedAt: string;
    completedAt: string | null;
};

export type QuizHistoryPagination = {
    limit: number;
    hasNext: boolean;
    nextCursor: string | null;
};

export type QuizHistoryResponse = {
    data: QuizHistoryItem[];
    pagination: QuizHistoryPagination;
};