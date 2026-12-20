export type QuizDifficulty = "EASY" | "MEDIUM" | "HARD";
export type QuizStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type QuizSubject = {
    id: string;
    name: string;
    slug: string,
    icon?: string | null,
    color?: string | null
}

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
    randomize: boolean;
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