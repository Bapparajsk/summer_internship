import { Text, View } from "react-native";
import { Flame } from "lucide-react-native";
import { Separator } from "heroui-native";

import {
    getDays,
    formatDateKey,
    formatMonthYear,
} from "@/utils/date";

type Activity = {
    date: string; // YYYY-MM-DD
    quizzes: number;
};

type Props = {
    activity?: Activity[];
};

const EMPTY_ACTIVITY: Activity[] = [];

const weekdays = [
    "MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN",
];

export const QuizActivityCalendar = ({
    activity = EMPTY_ACTIVITY,
}: Props) => {
    const now = new Date();

    const year = now.getFullYear();
    const month = now.getMonth();

    const today = formatDateKey(now);
    const monthKey = today.slice(0, 7);

    const days = getDays(new Date(year, month, 1));

    const activityMap = new Map<string, number>();

    for (const item of activity) {
        if (!item.date.startsWith(`${monthKey}-`)) continue;

        activityMap.set(
            item.date,
            (activityMap.get(item.date) ?? 0) + item.quizzes,
        );
    }

    const quizDays = Array.from(activityMap.values()).filter(
        (quizzes) => quizzes > 0,
    ).length;

    return (
        <View className="overflow-hidden mb-6">
            {/* Header */}
            <View className="flex-row items-start justify-between">
                <View>
                    <Text className="font-poppins-semibold text-base text-text-primary">
                        Quiz activity
                    </Text>

                    <Text className="mt-0.5 font-poppins-medium text-[10px] text-text-secondary">
                        Complete a quiz to mark your day.
                    </Text>
                </View>

                <View className="flex-row items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1.5">
                    <View className="h-1.5 w-1.5 rounded-full bg-primary" />

                    <Text className="font-poppins-medium leading-normal text-[9px] uppercase tracking-wider text-primary">
                        {formatMonthYear(now)}
                    </Text>
                </View>
            </View>

            <Separator className="my-2" />

            {/* Weekdays */}
            <View className="mb-1 flex-row">
                {weekdays.map((day) => (
                    <Text
                        key={day}
                        className="flex-1 text-center font-poppins-medium text-[9px] tracking-wider text-text-secondary"
                    >
                        {day}
                    </Text>
                ))}
            </View>

            {/* Calendar */}
            <View className="flex-row flex-wrap">
                {days.map((day, index) => {
                    if (day === null) {
                        return (
                            <View
                                key={`empty-${index}`}
                                className="mb-1.5 w-[14.285%] px-0.5"
                            />
                        );
                    }

                    const dateKey = formatDateKey(
                        new Date(year, month, day),
                    );

                    const quizzes = activityMap.get(dateKey) ?? 0;

                    const completed = quizzes > 0;
                    const multiple = quizzes > 1;
                    const isToday = dateKey === today;

                    return (
                        <View
                            key={dateKey}
                            className="mb-1.5 w-[14.285%] px-0.5"
                        >
                            <View
                                className={`h-10 items-center justify-center rounded-[18px] border border-border ${
                                    completed
                                        ? multiple
                                            ? "bg-primary/30"
                                            : "bg-primary/15"
                                        : "bg-surface-container/50"
                                }`}
                            >
                                <Text
                                    className={`font-poppins-medium text-[10px] ${
                                        completed
                                            ? "text-text-primary"
                                            : "text-text-secondary"
                                    }`}
                                >
                                    {day}
                                </Text>

                                {isToday && (
                                    <View className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-primary" />
                                )}
                            </View>
                        </View>
                    );
                })}
            </View>

            {/* Summary */}
            <View className="mt-2 flex-row items-center justify-between border-t border-border-subtle pt-3">
                <View className="flex-row items-center gap-2">
                    <View className="h-6 w-6 items-center justify-center rounded-md bg-primary-soft">
                        <Flame
                            size={13}
                            color="#5CC6E2"
                            fill="#5CC6E2"
                        />
                    </View>

                    <Text className="font-poppins-semibold text-xs text-text-primary">
                        {quizDays} quiz days this month
                    </Text>
                </View>

                <Text className="font-poppins-medium text-[10px] text-primary">
                    Keep going
                </Text>
            </View>
        </View>
    );
};