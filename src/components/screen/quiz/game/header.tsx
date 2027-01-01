import { MaterialIcons } from '@expo/vector-icons';
import { View, Text } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { SegmentedProgress } from '@/components/ui/progressBar';
import { useEffect } from 'react';

import {
    stop,
    tick,
    useQuizTimerStore,
    useQuizNavigationStore,
} from '@/store/quiz';
import * as Haptics from 'expo-haptics';
import Animated, {
    cancelAnimation,
    Easing,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { cn } from 'heroui-native';
import { QuizPowerUps } from '@/components/quiz';
import { difficultyColors, DifficultyColorsType } from '@/utils/quiz/difficulty.config';
import { QuizSubject } from '@/types/quiz';
import { getQuizIcon } from '@/components/lib/icon/quiz';

const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds
        .toString()
        .padStart(2, '0')}`;
};

const QuizTimer = () => {
    const { timeLeft, isRunning } = useQuizTimerStore(
        useShallow(state => ({
            timeLeft: state.timeLeft,
            isRunning: state.isRunning,
        }))
    );

    const scale = useSharedValue(1);
    const reduceMotion = useReducedMotion();

    const isWarning =
        timeLeft > 0 &&
        timeLeft <= 10;

    useEffect(() => {
        if (!isWarning || reduceMotion) {
            cancelAnimation(scale);
            scale.value = 1;
            return;
        }

        scale.value = withRepeat(
            withSequence(
                withTiming(1.12, {
                    duration: 450,
                    easing: Easing.inOut(Easing.sin),
                }),
                withTiming(1, {
                    duration: 450,
                    easing: Easing.inOut(Easing.sin),
                })
            ),
            -1,
            false
        );

        return () => cancelAnimation(scale);
    }, [isWarning, reduceMotion, scale]);

    useEffect(() => {
        if (timeLeft === 10) {
            void Haptics.impactAsync(
                Haptics.ImpactFeedbackStyle.Light
            );
        }

        if (timeLeft === 0) {
            void Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Error
            );
        }
    }, [timeLeft]);

    useEffect(() => {
        if (!isRunning) return;

        const timer =
            setInterval(() => {
                tick();
            }, 1000);

        return () =>
            clearInterval(timer);
    }, [isRunning]);

    useEffect(() => {
        if (isRunning && timeLeft === 0) {
            stop();
        }
    }, [isRunning, timeLeft]);

    const animatedStyle =
        useAnimatedStyle(() => ({
            transform: [
                {
                    scale: scale.value,
                },
            ],
        }));

    const formatted = formatTime(timeLeft);

    return (
        <Animated.View
            style={animatedStyle}
            accessible
            accessibilityRole="timer"
            accessibilityLabel={`Time remaining ${formatted}`}
            className={cn("flex-row items-center rounded-full px-4 py-2 border", {
                "border-rose-500/30 bg-rose-500/10": isWarning,
                "border-cyan-500/20 bg-cyan-500/10": !isWarning,
            })}
        >
            <MaterialIcons
                name="timer"
                size={16}
                color={
                    isWarning
                        ? '#FB7185'
                        : '#22D3EE'
                }
            />

            <Text
                className={`ml-2 font-poppins-semibold ${isWarning
                    ? 'text-rose-400'
                    : 'text-cyan-400'
                    }`}
            >
                {formatted}
            </Text>
        </Animated.View>
    );
};

type QuizGameHeaderProps = {
    topic: string;
    icon?: string | null;
    difficulty: DifficultyColorsType;
    subject: QuizSubject;
};


export const QuizGameHeader = ({ topic, icon, difficulty, subject }: QuizGameHeaderProps) => {

    const { totalAnswered, totalQuestions } = useQuizNavigationStore(
        useShallow((state) => ({
            totalAnswered: state.totalAnswered,
            totalQuestions: state.totalQuestions,
        }))
    );

    const { Icon, name } = getQuizIcon(icon ?? "exclamation");
    const config = difficultyColors[difficulty];

    return (
        <View className="pt-1">

            {/* Header Row */}
            <View className="mb-3 flex-row items-center justify-between">
                <View className='flex-1 justify-center pr-3'>
                    <Text className="text-xs uppercase font-poppins-medium tracking-wider text-zinc-500">
                        Question
                    </Text>
                    <View className='flex-row items-center gap-x-1'>
                        <Text
                            numberOfLines={2}
                            ellipsizeMode="tail"
                            className='flex-1 text-text-primary font-poppins-semibold'
                        >
                            {topic}
                        </Text>
                    </View>
                </View>

                {/* Timer */}
                <QuizTimer />

            </View>

            <View className='w-full h-1.5'>
                <SegmentedProgress
                    primaryColor='#22D3EE'
                    progress={
                        totalQuestions > 0
                            ? Math.min(
                                100,
                                Math.max(0, (totalAnswered / totalQuestions) * 100)
                            ) : 0
                    }
                />
            </View>

            <View className="flex-row items-start justify-between mt-2">
                <View className='flex-row items-center gap-x-1'>
                    <View className="flex-row items-center gap-x-1 rounded-full bg-emerald-500/30 px-3 py-1 border border-emerald-500">
                        <Icon name={name} color={"#00bc7d"} size={12} />
                        <Text
                            className="text-[10px] leading-normal font-poppins-semibold capitalize text-emerald-400"
                        >
                            {subject.name}
                        </Text>
                    </View>
                    <View
                        className="rounded-full bg-amber-500/10 px-3 py-1 border"
                        style={{
                            backgroundColor: config.bg,
                            borderColor: config.border
                        }}
                    >
                        <Text
                            className="text-[10px] leading-normal font-poppins-medium capitalize"
                            style={{ color: config.text }}
                        >
                            {difficulty}
                        </Text>
                    </View>
                </View>

                <QuizPowerUps />
            </View>
        </View>
    );
};