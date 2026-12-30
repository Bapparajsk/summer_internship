import { useFinishQuiz } from '@/hooks/mutations/use-finish-quiz';
import { useStartQuiz } from '@/hooks/mutations/use-start-quiz';
import { useSubmitAnswer } from '@/hooks/mutations/use-submit-answer';
import {
    markNavigationFailed,
    markNavigationPending,
    reset,
    setDefaultNavigations,
    start,
    stop,
    updateNavigation,
    useQuizNavigationStore,
    useQuizTimerStore,
} from '@/store/quiz';
import type { FinishQuizResponse, StartedQuiz } from '@/types/quiz-game';
import { shuffleArray } from '@/utils/quiz/shuffleArray';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type PagerView from 'react-native-pager-view';
import type { RoomInfoHeaderProps } from '@/components/screen/quiz/waitingRoom';

type LocalSearchParams = {
    quizId?: string;
    title?: string;
    chapter?: string;
    questionCount?: string;
    durationMinutes?: string;
    difficulty?: RoomInfoHeaderProps['difficulty'];
    isRoom?: 'true' | 'false';
};

const DIFFICULTIES = {
    EASY: 'easy',
    MEDIUM: 'medium',
    HARD: 'hard',
    EXPERT: 'expert',
} as const;

export const useGameControl = () => {
    const params = useLocalSearchParams() as LocalSearchParams;
    const {
        quizId,
        title,
        chapter,
        questionCount,
        durationMinutes,
        difficulty: gameDifficulty,
        isRoom,
    } = params;
    const router = useRouter();

    const currentQuestionIndex = useQuizNavigationStore(
        state => state.currentQuestionIndex
    );
    const currentQuestion = useQuizNavigationStore(
        state => state.navigations[state.currentQuestionIndex]
    );
    const failedQuestionIndex = useQuizNavigationStore(state =>
        state.navigations.findIndex(
            navigation => navigation.status === 'failed'
        )
    );
    const timeLeft = useQuizTimerStore(state => state.timeLeft);
    const isTimerRunning = useQuizTimerStore(state => state.isRunning);
    const [answerError, setAnswerError] = useState<string | null>(null);

    const pagerRef = useRef<PagerView>(null);
    const requestedQuizRef = useRef(false);
    const initializedAttemptRef = useRef<string | null>(null);
    const finishingRef = useRef(false);
    const finishRequestedRef = useRef(false);
    const finishOnTimeoutRef = useRef(false);
    const inFlightAnswersRef = useRef(new Set<number>());

    const {
        mutate: startQuizAttempt,
        data: startResult,
        isError: startError,
        error: startErrorDetails,
    } = useStartQuiz();
    const { mutateAsync: submitAnswerAsync } = useSubmitAnswer();
    const {
        mutate: finishQuizAttempt,
        isPending: isFinishing,
        isError: finishError,
        error: finishErrorDetails,
    } = useFinishQuiz();

    const startedQuiz: StartedQuiz | undefined = startResult?.quiz;

    const redirectToCompletionScreen = useCallback((
        result: FinishQuizResponse,
        elapsedDurationSeconds: number
    ) => {
        router.replace({
            pathname: '/quiz/completion_waiting_room',
            params: {
                gameResult: JSON.stringify(result),
                gameDetails: JSON.stringify({
                    quizId,
                    title,
                    chapter,
                    questionCount: Number(questionCount),
                    totalQuestions: result.totalQuestions,
                    notAttempted: result.notAttempted,
                    durationMinutes: Number(durationMinutes),
                    difficulty: gameDifficulty,
                    elapsedDurationSeconds,
                }),
                isRoom: isRoom ?? 'false',
            },
        });
    }, [
        chapter,
        durationMinutes,
        gameDifficulty,
        isRoom,
        questionCount,
        quizId,
        router,
        title,
    ]);

    const requestQuizStart = useCallback(() => {
        if (!quizId || requestedQuizRef.current) return;

        requestedQuizRef.current = true;
        stop();
        reset(0);
        startQuizAttempt(quizId, {
            onError: () => {
                requestedQuizRef.current = false;
            },
        });
    }, [quizId, startQuizAttempt]);

    useEffect(() => {
        requestQuizStart();
    }, [requestQuizStart]);

    useEffect(() => {
        if (
            !startResult ||
            initializedAttemptRef.current === startResult.attemptId
        ) {
            return;
        }

        const { attemptId, quiz } = startResult;
        initializedAttemptRef.current = attemptId;
        finishOnTimeoutRef.current = false;
        setDefaultNavigations(quiz.questions.length);

        if (quiz.questions.length > 0) {
            reset(quiz.duration * 60);
            start();
        } else {
            reset(0);
        }
    }, [startResult]);

    const finishAttempt = useCallback(() => {
        const attemptId = startResult?.attemptId;
        if (
            !attemptId ||
            !startedQuiz ||
            initializedAttemptRef.current !== attemptId ||
            finishingRef.current
        ) {
            return;
        }

        finishingRef.current = true;
        finishQuizAttempt(attemptId, {
            onSuccess: result => {
                const elapsedDurationSeconds = Math.max(
                    0,
                    startedQuiz.duration * 60 -
                        useQuizTimerStore.getState().timeLeft
                );
                redirectToCompletionScreen(result, elapsedDurationSeconds);
                stop();
            },
            onError: () => {
                finishingRef.current = false;
            },
        });
    }, [finishQuizAttempt, redirectToCompletionScreen, startResult, startedQuiz]);

    const finishAfterSubmittedAnswers = useCallback(() => {
        if (
            !finishRequestedRef.current ||
            inFlightAnswersRef.current.size > 0
        ) {
            return;
        }

        const { navigations, totalQuestions } =
            useQuizNavigationStore.getState();
        const allAnswersSubmitted =
            navigations.length === totalQuestions &&
            navigations.every(
                navigation =>
                    navigation.status === 'correct' ||
                    navigation.status === 'incorrect'
            );

        if (finishOnTimeoutRef.current || allAnswersSubmitted) {
            finishAttempt();
        }
    }, [finishAttempt]);

    useEffect(() => {
        if (
            timeLeft === 0 &&
            isTimerRunning &&
            startedQuiz &&
            startedQuiz.questions.length > 0 &&
            initializedAttemptRef.current === startResult?.attemptId
        ) {
            finishRequestedRef.current = true;
            finishOnTimeoutRef.current = true;
            finishAfterSubmittedAnswers();
        }
    }, [
        finishAfterSubmittedAnswers,
        isTimerRunning,
        startResult?.attemptId,
        startedQuiz,
        timeLeft,
    ]);

    useEffect(() => () => stop(), []);

    const submitOptionAnswer = useCallback((
        questionIndex: number,
        questionId: string,
        selectedOptionIds: string[],
        shouldAdvance = true
    ) => {
        const attemptId = startResult?.attemptId;
        const currentStatus =
            useQuizNavigationStore.getState().navigations[questionIndex]?.status;

        if (
            !attemptId ||
            !startedQuiz ||
            (currentStatus !== 'unanswered' && currentStatus !== 'failed') ||
            inFlightAnswersRef.current.has(questionIndex)
        ) {
            return false;
        }

        const isLastQuestion =
            questionIndex === startedQuiz.questions.length - 1;
        if (shouldAdvance && isLastQuestion) {
            finishRequestedRef.current = true;
        }

        inFlightAnswersRef.current.add(questionIndex);
        markNavigationPending({ index: questionIndex, selectedOptionIds });

        void submitAnswerAsync({
            attemptId,
            answer: { questionId, selectedOptionIds },
        })
            .then(response => {
                updateNavigation({
                    index: questionIndex,
                    status: response.isCorrect ? 'correct' : 'incorrect',
                });
                inFlightAnswersRef.current.delete(questionIndex);

                const hasFailedAnswers =
                    useQuizNavigationStore.getState().navigations.some(
                        navigation => navigation.status === 'failed'
                    );
                if (!hasFailedAnswers) setAnswerError(null);
                finishAfterSubmittedAnswers();
            })
            .catch(error => {
                markNavigationFailed(questionIndex);
                inFlightAnswersRef.current.delete(questionIndex);
                setAnswerError(
                    error instanceof Error
                        ? error.message
                        : 'Unable to submit your answer. Please retry.'
                );
                finishAfterSubmittedAnswers();
            });

        return true;
    }, [finishAfterSubmittedAnswers, startResult, startedQuiz, submitAnswerAsync]);

    const handleNext = useCallback(() => {
        if (
            !startedQuiz ||
            !currentQuestion ||
            (currentQuestion.status !== 'correct' &&
                currentQuestion.status !== 'incorrect')
        ) {
            return;
        }

        if (currentQuestionIndex === startedQuiz.questions.length - 1) {
            finishRequestedRef.current = true;
            finishAfterSubmittedAnswers();
            return;
        }

        pagerRef.current?.setPage(currentQuestionIndex + 1);
    }, [
        currentQuestion,
        currentQuestionIndex,
        finishAfterSubmittedAnswers,
        startedQuiz,
    ]);

    const retryFailedAnswer = useCallback(() => {
        if (failedQuestionIndex < 0) return;

        const navigation =
            useQuizNavigationStore.getState().navigations[failedQuestionIndex];
        const question = startedQuiz?.questions[failedQuestionIndex];
        if (!navigation || !question) return;

        submitOptionAnswer(
            failedQuestionIndex,
            question.id,
            navigation.selectedOptionIds,
            false
        );
    }, [failedQuestionIndex, startedQuiz, submitOptionAnswer]);

    const handlePrev = useCallback(() => {
        if (currentQuestionIndex > 0) {
            pagerRef.current?.setPage(currentQuestionIndex - 1);
        }
    }, [currentQuestionIndex]);

    const quizQuestions = useMemo(() => {
        if (!startedQuiz) return undefined;
        return startedQuiz.randomize_quiz
            ? shuffleArray(startedQuiz.questions)
            : startedQuiz.questions;
    }, [startedQuiz]);

    return {
        quizId,
        pagerRef,
        startedQuiz,
        quizQuestions,
        currentQuestionIndex,
        failedQuestionIndex,
        answerError,
        startError,
        startErrorMessage: startErrorDetails?.message,
        finishError,
        finishErrorMessage: finishErrorDetails?.message,
        isFinishing,
        isTimerRunning,
        difficulty: startedQuiz
            ? DIFFICULTIES[startedQuiz.difficulty]
            : undefined,
        requestQuizStart,
        submitOptionAnswer,
        handleNext,
        handlePrev,
        retryFailedAnswer,
        finishAttempt,
    };
};
