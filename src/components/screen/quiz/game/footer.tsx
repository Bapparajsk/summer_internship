
import { useQuizNavigationStore } from "@/store/quiz";
import { memo, useEffect } from "react";
import { View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";
import { cn } from "heroui-native";
import { Button } from "@/components/ui/button";

type QuizFooterProps = {
    currentQuestion: number;
    onNext?: () => void;
    onPrev?: () => void;
    canSubmit: boolean;
    isLoading: boolean;
};

type ProgressDotProps = {
    index: number;
    active: boolean;
};

const ProgressDot = memo(({ index, active }: ProgressDotProps) => {
    const status = useQuizNavigationStore(
        state => state.navigations[index]?.status
    );

    const scale = useSharedValue(active ? 1.2 : 1);

    useEffect(() => {
        scale.value = withSpring(active ? 1.2 : 1, {
            stiffness: 220,
            damping: 20,
        });
    }, [active, scale]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View
            style={animatedStyle}
            className={cn("h-2.5 w-2.5 rounded-full bg-white/20", {
                "bg-gray-400": active,
                "bg-cyan-400": status === "correct",
                "bg-rose-400": status === "incorrect",
            })}
        />
    );
});

ProgressDot.displayName = "ProgressDot";

const ProgressTracker = memo(({ currentQuestion }: {
    currentQuestion: number;
}) => {
    const totalQuestions = useQuizNavigationStore(
        state => state.totalQuestions
    );

    return (
        <View className="mb-5 items-center">
            <View className="flex-row items-center gap-2">
                {Array.from({ length: totalQuestions }, (_, index) => (
                    <ProgressDot
                        key={index}
                        index={index}
                        active={currentQuestion - 1 === index}
                    />
                ))}
            </View>
        </View>
    );
});

ProgressTracker.displayName = "ProgressTracker";

export const QuizFooter = memo(({
    currentQuestion,
    onNext,
    onPrev,
    canSubmit,
    isLoading,
}: QuizFooterProps) => {
    const totalQuestions = useQuizNavigationStore(
        state => state.totalQuestions
    );
    const hasAnswered = useQuizNavigationStore(
        state => state.navigations[currentQuestion - 1]?.status !== "unanswered"
    );

    const buttonText = currentQuestion === totalQuestions && hasAnswered
        ? "Finish Quiz"
        : hasAnswered
            ? "Next Question"
            : "Submit Answer";

    return (
        <View className="mt-auto pt-4">
            <ProgressTracker currentQuestion={currentQuestion} />

            <View className="flex-row">
                <View className="w-2/6">
                    <Button
                        title="Prev"
                        disabled={currentQuestion === 1 || isLoading}
                        variant={"outline"}
                        onPress={onPrev}
                        leftIcon={currentQuestion === 1 ? "close-circle-outline" : "arrow-back"}
                        textStyle={{ marginLeft: 5 }}
                    />
                </View>

                <View className="w-4/6 pl-2">
                    <Button
                        onPress={onNext}
                        title={buttonText}
                        textStyle={{ marginRight: 5 }}
                        variant="outline"
                        theme="light"
                        rightIcon={currentQuestion === totalQuestions && hasAnswered ? "flag" : "arrow-forward"}
                        isLoading={isLoading}
                        disabled={!hasAnswered && !canSubmit}
                    />
                </View>
            </View>
        </View>
    );
});

QuizFooter.displayName = "QuizFooter";
