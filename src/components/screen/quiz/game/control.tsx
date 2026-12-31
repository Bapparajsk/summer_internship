import { setCurrentQuestionIndex } from '@/store/quiz';
import { Text, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import { QuizFooter } from './footer';
import { QuizGameHeader } from './header';
import QuizOptionsSectionMemo from './optionsSection';
import { QuizTimeoutModal } from './timeoutModal';
import { Dialog } from 'heroui-native/dialog';
import { Button } from '@/components/ui/button';
import { useGameControl } from '@/hooks/use-game-control';
import { usePreventRemove } from 'expo-router/react-navigation';
import { QuizLoading } from '@/components/ui/loading';

export const GameControl = () => {
    const {
        quizId,
        pagerRef,
        startedQuiz,
        quizQuestions,
        currentQuestionIndex,
        failedQuestionIndex,
        answerError,
        startError,
        startErrorMessage,
        finishError,
        finishErrorMessage,
        isFinishing,
        isTimerRunning,
        difficulty,
        requestQuizStart,
        submitOptionAnswer,
        handleNext,
        handlePrev,
        retryFailedAnswer,
        finishAttempt,
    } = useGameControl();

    usePreventRemove(
        isTimerRunning && !isFinishing,
        () => {}
    );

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
                    {startErrorMessage}
                </Text>
                <Button title="Retry" onPress={requestQuizStart} />
            </View>
        );
    }

    if (!startedQuiz || !difficulty) {
        return (
            <View className="h-full w-full items-center justify-center">
                <QuizLoading />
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

    return (
        <View className="h-full w-full px-4 pb-4">
            <QuizGameHeader
                topic={startedQuiz.chapter}
                icon={startedQuiz.subject.icon}
                difficulty={difficulty}
                subject={startedQuiz.subject}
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
                                randomizeOptions={startedQuiz.randomize_quiz_question}
                                showCorrectAnswers={startedQuiz.show_correct_answers}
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
