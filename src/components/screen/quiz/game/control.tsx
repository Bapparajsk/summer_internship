import { useFinishQuiz } from '@/hooks/mutations/use-finish-quiz';
import { useStartQuiz } from '@/hooks/mutations/use-start-quiz';
import { useSubmitAnswer } from '@/hooks/mutations/use-submit-answer';
import type { FinishQuizResponse, StartedQuiz } from '@/types/quiz-game';
import {
    reset,
    markNavigationFailed,
    markNavigationPending,
    setCurrentQuestionIndex,
    setDefaultNavigations,
    start,
    stop,
    updateNavigation,
    useQuizNavigationStore,
    useQuizTimerStore,
} from '@/store/quiz';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import { QuizFooter } from './footer';
import { QuizGameHeader } from './header';
import QuizOptionsSectionMemo from './optionsSection';
import { QuizTimeoutModal } from './timeoutModal';
import { Dialog } from 'heroui-native';
import { Button } from '@/components/ui/button';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { shuffleArray } from '@/utils/quiz/shuffleArray';
import type { RoomInfoHeaderProps } from '../waitingRoom';

type LocalSearchParams = {
    quizId?: string;
    title?: string;
    chapter?: string;
    questionCount?: string;
    durationMinutes?: string;
    difficulty?: RoomInfoHeaderProps['difficulty'];
    isRoom?: 'true' | 'false';
};

export const GameControl = () => {
    const { quizId, title, chapter, questionCount, durationMinutes, difficulty: gameDifficulty, isRoom } = useLocalSearchParams() as LocalSearchParams;

    const router = useRouter();

    const currentQuestionIndex = useQuizNavigationStore(
        state => state.currentQuestionIndex
    );
    const currentQuestion = useQuizNavigationStore(
        state => state.navigations[state.currentQuestionIndex]
    );
    const failedQuestionIndex = useQuizNavigationStore(state =>
        state.navigations.findIndex(navigation => navigation.status === 'failed')
    );

    const timeLeft = useQuizTimerStore(state => state.timeLeft);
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
            pathname: "/quiz/completion_waiting_room",
            params: {
                gameResult: JSON.stringify(result),
                gameDetails: JSON.stringify({
                    quizId,
                    title,
                    chapter,
                    questionCount: Number(questionCount),
                    durationMinutes: Number(durationMinutes),
                    difficulty: gameDifficulty,
                    elapsedDurationSeconds,
                }),
                isRoom: isRoom ?? "false",
            }
        });
    }, [chapter, durationMinutes, gameDifficulty, isRoom, questionCount, quizId, router, title]);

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
        if (!startResult || initializedAttemptRef.current === startResult.attemptId) {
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
            onSuccess: (result) => {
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

    const handleNext = () => {
        if (
            !startedQuiz ||
            !currentQuestion ||
            (currentQuestion.status !== 'correct' &&
                currentQuestion.status !== 'incorrect')
        ) return;

        if (currentQuestionIndex === startedQuiz.questions.length - 1) {
            finishRequestedRef.current = true;
            finishAfterSubmittedAnswers();
            return;
        }

        pagerRef.current?.setPage(currentQuestionIndex + 1);
    };

    const retryFailedAnswer = () => {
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
    };

    const handlePrev = () => {
        if (currentQuestionIndex > 0) {
            pagerRef.current?.setPage(currentQuestionIndex - 1);
        }
    };

    const quizQuestions = useMemo(() => {
        return !startedQuiz?.randomize ? startedQuiz?.questions : shuffleArray(startedQuiz.questions)
    }, [startedQuiz])

    if (!quizId || typeof quizId !== 'string') {
        return (
            <View className="h-full w-full items-center justify-center">
                <Text className="font-poppins-medium text-danger">
                    Quiz ID is invalid.
                </Text>
            </View>
        );
    }

    if (startError) {
        return (
            <View className="h-full w-full items-center justify-center px-6">
                <Text className="mb-4 text-center font-poppins-medium text-danger">
                    {startErrorDetails.message}
                </Text>
                <Button title="Retry" onPress={requestQuizStart} />
            </View>
        );
    }

    if (!startResult || !startedQuiz) {
        return (
            <View className="h-full w-full items-center justify-center">
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    if (startedQuiz.questions.length === 0) {
        return (
            <View className="h-full w-full items-center justify-center">
                <Text className="font-poppins-medium text-text-primary">
                    This quiz has no questions.
                </Text>
            </View>
        );
    }

    const finishErrorMessage = finishErrorDetails?.message;
    const difficulty = ({
        EASY: 'easy',
        MEDIUM: 'medium',
        HARD: 'hard',
    } as const)[startedQuiz.difficulty];


    return (
        <View className="h-full w-full px-4 pb-4">
            <QuizGameHeader
                topic={startedQuiz.chapter}
                icon={startedQuiz.icon}
                difficulty={difficulty}
            />

            {(answerError || finishError) && (
                <Text className="mt-2 text-center font-poppins-medium text-danger">
                    {answerError ?? finishErrorMessage}
                </Text>
            )}
            {failedQuestionIndex >= 0 && (
                <Button
                    title={`Retry answer to question ${failedQuestionIndex + 1}`}
                    onPress={retryFailedAnswer}
                    style={{ marginTop: 8 }}
                />
            )}

            <PagerView
                ref={pagerRef}
                style={{ flex: 1 }}
                initialPage={0}
                offscreenPageLimit={1}
                overdrag={false}
                onPageSelected={event =>
                    setCurrentQuestionIndex(event.nativeEvent.position)
                }
                pageMargin={20}
                scrollEnabled={false}
            >
                {quizQuestions?.map((question, index) => (
                    <View
                        key={question.id}
                        style={{ flex: 1 }}
                        collapsable={false}
                    >
                        {Math.abs(index - currentQuestionIndex) <= 1 && (
                            <QuizOptionsSectionMemo
                                questionIndex={index}
                                quiz={question}
                                gameId={`quiz-${startedQuiz.id}-${index}`}
                                onSubmitAnswer={submitOptionAnswer}
                            />
                        )}
                    </View>
                ))}
            </PagerView>

            <QuizFooter
                currentQuestion={currentQuestionIndex + 1}
                onNext={handleNext}
                onPrev={handlePrev}
                isLoading={isFinishing}
            />
            <Dialog
                isOpen={isFinishing}
                animation="disable-all"
            >
                <Dialog.Portal>
                    <Dialog.Overlay className="bg-black/50" />
                    <Dialog.Content className="p-0">
                        <QuizTimeoutModal
                            title="Quiz Complete"
                            description="Submitting your results..."
                        />
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog>
            {finishError && (
                <Button
                    title="Retry finish"
                    onPress={finishAttempt}
                    style={{ marginTop: 8 }}
                />
            )}
        </View>
    );
};
