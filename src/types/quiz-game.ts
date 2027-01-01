import { QuizSubject } from "./quiz";

export type QuizOption = {
  id: string;
  text: string;
  order: number;
};

export type QuizQuestion = {
  id: string;
  question: string;
  type: "SINGLE_CHOICE" | "MULTIPLE_CHOICE";
  explanation?: string | null;
  order: number;
  options: QuizOption[];
};

export type StartedQuiz = {
  id: string;
  title: string;
  chapter: string;
  description: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
  duration: number;
  subject: QuizSubject;
  randomize_quiz: boolean;
  randomize_quiz_question: boolean;
  show_correct_answers: boolean;
  questions: QuizQuestion[];
};

export type StartQuizResponse = {
  attemptId: string;
  startedAt: string;
  expiresAt: string;
  quiz: StartedQuiz;
};

export type SubmitAnswerInput = {
  questionId: string;
  selectedOptionIds: string[];
};

export type SubmitAnswerResponse = {
  questionId: string;
  isCorrect: boolean;
  pointsAwarded: number;
  answered: number;
  totalQuestions: number;
  completed: boolean;
};

export type FinishQuizResponse = {
  attemptId: string;
  status: "COMPLETED" | "IN_PROGRESS" | "ABANDONED";
  score: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  answered: number;
  totalQuestions: number;
  notAttempted: number;
};