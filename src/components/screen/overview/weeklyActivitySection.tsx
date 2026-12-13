import { Card, cn, Skeleton } from "heroui-native";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";

import { useWeeklyActivity } from "@/hooks/queries/use-weekly-activity";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const getLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const getDayLabel = (date: string) => {
    const [year, month, day] = date.split("-").map(Number);

    return new Date(year, month - 1, day)
        .toLocaleDateString("en-US", { weekday: "short" })
        .charAt(0);
};

interface ActivityBarProps {
    day: string;
    value: number;
    maxValue: number;
    peak?: boolean;
    today?: boolean;
    selected: boolean;
    onPress: () => void;
}

const ActivityBar = ({
    day,
    value,
    maxValue,
    peak,
    today,
    selected,
    onPress,
}: ActivityBarProps) => {
    const scale = useSharedValue(1);

    const handlePressIn = () => {
        scale.value = withSpring(0.94, {
            damping: 15,
            stiffness: 300,
        });
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, {
            damping: 12,
            stiffness: 250,
        });
    };

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scaleY: scale.value }],
    }));

    const percentage = (value / Math.max(maxValue, 1)) * 100;

    return (
        <View className="flex-1 items-center">
            {/* Value */}
            <View className="h-5 items-center justify-center">
                {selected && (
                    <Text
                        className={cn(
                            "font-poppins-medium text-[10px]",
                            {
                                "text-primary": peak,
                                "text-text-secondary": !peak,
                            }
                        )}
                    >
                        {value}
                    </Text>
                )}
            </View>

            {/* Bar area */}
            <AnimatedPressable
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={animatedStyle}
                className="h-24 w-full justify-end rounded-t-2xl bg-surface-container"
            >
                <View
                    style={{
                        height: `${percentage}%`,
                    }}
                    className={cn("w-full rounded-t-2xl", {
                        "bg-success": today,
                        "bg-primary": !today,
                    })}
                />
            </AnimatedPressable>

            {/* Day */}
            <View className="mt-1.5 items-center">
                <Text
                    className={cn(
                        "font-poppins-semibold text-[10px]",
                        {
                            "text-primary": today || selected,
                            "text-text-tertiary": !(today || selected),
                        }
                    )}
                >
                    {day}
                </Text>
            </View>
        </View>
    );
};

export const WeeklyActivity = () => {
    const {
        data: weeklyActivity,
        isLoading,
        isError,
        refetch,
    } = useWeeklyActivity();

    console.log(weeklyActivity);

    const [selectedDay, setSelectedDay] = useState<string | null>(null);

    const today = getLocalDate(new Date());

    const { activity, total, maxValue } = useMemo(() => {
        const days = weeklyActivity ?? [];

        const maxValue = Math.max(
            0,
            ...days.map((item) => item.count)
        );

        return {
            activity: days.map((item) => ({
                date: item.date,
                day: getDayLabel(item.date),
                value: item.count,
                peak: item.count > 0 && item.count === maxValue,
                today: item.date === today,
            })).reverse(),

            total: days.reduce(
                (sum, item) => sum + item.count,
                0
            ),

            maxValue,
        };
    }, [weeklyActivity, today]);

    const activeDay =
        selectedDay ??
        activity.find((item) => item.today)?.date ??
        activity[activity.length - 1]?.date;

    return (
        <Card className="rounded-[34px] border border-border bg-white/4">
            {/* Header */}
            <Card.Header>
                <View className="w-full flex-row items-center justify-between">
                    <View>
                        <Text className="font-poppins-semibold text-base text-text-primary">
                            Weekly activity
                        </Text>

                        <Text className="mt-0.5 font-poppins-medium text-xs text-text-secondary">
                            Your activity this week
                        </Text>
                    </View>

                    <Skeleton
                        isLoading={isLoading}
                        className="rounded-full"
                    >
                        <View className="rounded-full bg-surface-container-high px-2.5 py-1">
                            <Text className="font-poppins-semibold text-[10px] leading-normal text-primary">
                                {isError && !weeklyActivity
                                    ? "—"
                                    : `${total} quizzes`}
                            </Text>
                        </View>
                    </Skeleton>
                </View>
            </Card.Header>

            <Card.Body>
                {isLoading ? (
                    <WeeklyActivitySkeleton />
                ) : isError && !weeklyActivity ? (
                    <View className="h-36 items-center justify-center gap-2">
                        <Text className="font-poppins-medium text-xs text-text-secondary">
                            Unable to load activity
                        </Text>

                        <Pressable onPress={() => refetch()}>
                            <Text className="font-poppins-semibold text-xs text-primary">
                                Try again
                            </Text>
                        </Pressable>
                    </View>
                ) : (
                    <View className="flex-row items-end gap-2 pt-1">
                        {activity.map((item) => (
                            <ActivityBar
                                key={item.date}
                                day={item.day}
                                value={item.value}
                                maxValue={maxValue}
                                peak={item.peak}
                                today={item.today}
                                selected={activeDay === item.date}
                                onPress={() =>
                                    setSelectedDay(item.date)
                                }
                            />
                        ))}
                    </View>
                )}
            </Card.Body>
        </Card>
    );
};

const WeeklyActivitySkeleton = () => {
    return (
        <View className="flex-row items-end gap-2 pt-1">
            {Array.from({ length: 7 }, (_, index) => (
                <View
                    key={index}
                    className="flex-1 items-center"
                >
                    <View className="h-5" />

                    <Skeleton
                        isLoading
                        className="h-24 w-full rounded-t-2xl"
                    />

                    <Skeleton
                        isLoading
                        className="mt-1.5 h-3.5 w-2 rounded-md"
                    />
                </View>
            ))}
        </View>
    );
};