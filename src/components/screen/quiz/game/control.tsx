import { useFinishQuiz } from '@/hooks/mutations/use-finish-quiz';
import { useStartQuiz } from '@/hooks/mutations/use-start-quiz';
import { useSubmitAnswer } from '@/hooks/mutations/use-submit-answer';
import type { StartedQuiz } from '@/types/quiz-game';
import {
    reset,
    setCurrentQuestionIndex,
    setDefaultNavigations,
    start,
    stop,
    updateNavigation,
    useQuizNavigationStore,
    useQuizTimerStore,
} from '@/store/quiz';
import { useCallback, useEffect, useRef } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import { QuizFooter } from './footer';
import { QuizGameHeader } from './header';
import QuizOptionsSectionMemo from './optionsSection';
import { QuizTimeoutModal } from './timeoutModal';
import { Dialog } from 'heroui-native';
import { Button } from '@/components/ui/button';
import { useLocalSearchParams, useRouter } from 'expo-router';

export const GameControl = () => {
    const { quizId } = useLocalSearchParams<{ quizId?: string }>();
    const router = useRouter();
    const currentQuestionIndex = useQuizNavigationStore(
        state => state.currentQuestionIndex
    );
    const currentQuestion = useQuizNavigationStore(
        state => state.navigations[state.currentQuestionIndex]
    );
    const timeLeft = useQuizTimerStore(state => state.timeLeft);

    const pagerRef = useRef<PagerView>(null);
    const requestedQuizRef = useRef(false);
    const initializedAttemptRef = useRef<string | null>(null);
    const finishingRef = useRef(false);

    const {
        mutate: startQuizAttempt,
        data: startResult,
        isError: startError,
        error: startErrorDetails,
    } = useStartQuiz();
    const submitAnswer = useSubmitAnswer();
    const {
        mutate: finishQuizAttempt,
        isPending: isFinishing,
        isError: finishError,
        error: finishErrorDetails,
    } = useFinishQuiz();
    const startedQuiz: StartedQuiz | undefined = startResult?.quiz;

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
            initializedAttemptRef.current !== attemptId ||
            finishingRef.current
        ) {
            return;
        }

        finishingRef.current = true;
        finishQuizAttempt(attemptId, {
            onSuccess: () => {
                stop();
                router.replace('/quiz/completion_waiting_room');
            },
            onError: () => {
                finishingRef.current = false;
            },
        });
    }, [finishQuizAttempt, router, startResult]);

    useEffect(() => {
        const timer = useQuizTimerStore.getState();
        if (
            timeLeft === 0 &&
            timer.timeLeft === 0 &&
            timer.isRunning &&
            startedQuiz &&
            startedQuiz.questions.length > 0 &&
            initializedAttemptRef.current === startResult?.attemptId
        ) {
            finishAttempt();
        }
    }, [finishAttempt, startResult?.attemptId, startedQuiz, timeLeft]);

    useEffect(() => () => stop(), []);

    const handleNext = () => {
        if (!startedQuiz || !currentQuestion) return;

        if (currentQuestion.status === 'unanswered') {
            const attemptId = startResult?.attemptId;
            if (
                !attemptId ||
                !currentQuestion.selectedOptionIds.length ||
                submitAnswer.isPending
            ) {
                return;
            }

            const questionIndex = currentQuestionIndex;
            const question = startedQuiz.questions[questionIndex];
            submitAnswer.mutate(
                {
                    attemptId,
                    answer: {
                        questionId: question.id,
                        selectedOptionIds: currentQuestion.selectedOptionIds,
                    },
                },
                {
                    onSuccess: response => {
                        updateNavigation({
                            index: questionIndex,
                            status: response.isCorrect ? 'correct' : 'incorrect',
                        });
                    },
                }
            );
            return;
        }

        if (currentQuestionIndex === startedQuiz.questions.length - 1) {
            finishAttempt();
            return;
        }

        pagerRef.current?.setPage(currentQuestionIndex + 1);
    };

    const handlePrev = () => {
        if (currentQuestionIndex > 0) {
            pagerRef.current?.setPage(currentQuestionIndex - 1);
        }
    };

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

    const answerError = submitAnswer.error?.message;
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
                {startedQuiz.questions.map((question, index) => (
                    <QuizOptionsSectionMemo
                        key={question.id}
                        questionIndex={index}
                        quiz={question}
                        gameId={`quiz-${startedQuiz.id}-${index}`}
                    />
                ))}
            </PagerView>

            <QuizFooter
                currentQuestion={currentQuestionIndex + 1}
                onNext={handleNext}
                onPrev={handlePrev}
                canSubmit={Boolean(currentQuestion?.selectedOptionIds.length)}
                isLoading={submitAnswer.isPending || isFinishing}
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
