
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
                "bg-amber-400": status === "failed",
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
    const dotCount = totalQuestions
    const currentDotIndex = totalQuestions > 0
        ? Math.floor((currentQuestion - 1) * dotCount / totalQuestions)
        : -1;

    return (
        <View className="mb-5 items-center">
            <View className="w-[80%] flex-row flex-wrap items-center justify-center gap-2">
                {Array.from({ length: dotCount }, (_, dotIndex) => (
                    <ProgressDot
                        key={dotIndex}
                        index={dotIndex}
                        active={currentDotIndex === dotIndex}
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
    isLoading,
}: QuizFooterProps) => {
    const totalQuestions = useQuizNavigationStore(
        state => state.totalQuestions
    );
    const hasAnswered = useQuizNavigationStore(
        state => {
            const status = state.navigations[currentQuestion - 1]?.status;
            return status === "correct" || status === "incorrect";
        }
    );

    const buttonText = !hasAnswered
        ? "Choose an Answer"
        : currentQuestion === totalQuestions
            ? "Finish Quiz"
            : "Next Question";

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
                        disabled={!hasAnswered || isLoading}
                    />
                </View>
            </View>
        </View>
    );
});

QuizFooter.displayName = "QuizFooter";
