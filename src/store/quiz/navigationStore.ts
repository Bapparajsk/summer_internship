import { QuizStatus } from "@/components/quiz";
import { create } from "zustand";

export type QuizNavigationType = {
    questionIndex: number;
    status: QuizStatus;
    selectedOptionIds: string[];
};

type QuizNavigationStore = {
    currentQuestionIndex: number;
    totalQuestions: number;
    navigations: QuizNavigationType[];
    totalAnswered: number;
};

export const useQuizNavigationStore =
    create<QuizNavigationStore>(() => ({
        currentQuestionIndex: 0,
        totalQuestions: 0,
        navigations: [],
        totalAnswered: 0,
    }));

/**
 * Actions
 */

export const setDefaultNavigations = (
    total: number
) => {
    useQuizNavigationStore.setState({
        currentQuestionIndex: 0,
        totalQuestions: total,

        navigations: Array.from(
            { length: total },
            (_, index) => ({
                questionIndex: index,
                status: "unanswered",
                selectedOptionIds: [],
            })
        ),
        totalAnswered: 0,
    });
};

export const setCurrentQuestionIndex = (
    index: number
) => {
    useQuizNavigationStore.setState({
        currentQuestionIndex: index,
    });
};

export const markNavigationPending = ({
    index,
    selectedOptionIds,
}: {
    index: number;
    selectedOptionIds: string[];
}) => {
    useQuizNavigationStore.setState(state => {
        const current = state.navigations[index];

        if (
            !current ||
            (current.status !== "unanswered" && current.status !== "failed")
        ) {
            return state;
        }

        const navigations = [...state.navigations];

        navigations[index] = {
            ...current,
            status: "pending",
            selectedOptionIds,
        };

        return {
            navigations,
        };
    });
};

export const markNavigationFailed = (index: number) => {
    useQuizNavigationStore.setState(state => {
        const current = state.navigations[index];
        if (!current || current.status !== "pending") return state;

        const navigations = [...state.navigations];
        navigations[index] = { ...current, status: "failed" };

        return { navigations };
    });
};

export const updateNavigation = ({
    index,
    status,
}: {
    index: number;
    status: QuizStatus;
}) => {
    useQuizNavigationStore.setState(state => {
        const current = state.navigations[index];

        if (!current || current.status !== "pending") {
            return state;
        }

        const navigations = [...state.navigations];
        navigations[index] = { ...current, status };

        return {
            navigations,
            totalAnswered: state.totalAnswered + 1,
        };
    });
};