export type SubjectProgress = {
    subject_id: string;
    subject_name: string;
    icon: string | null;
    color: string | null;
    total_quizzes: number;
    completed_quizzes: number;
    progress: number;
};

export type SubjectProgressResponse = {
    data: SubjectProgress[]
}