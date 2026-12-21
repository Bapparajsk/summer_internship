import { getCommonIcon, IconName } from "@/components/lib/icon";
import { useUser } from "@/hooks/queries/use-user";
import { useAchievementStats } from "@/hooks/queries/use-achievement-stats";
import { LinearGradient } from "expo-linear-gradient";
import { Card, cn, Skeleton } from "heroui-native";
import { Pressable, Text, View } from "react-native";


type StatCardProps = {
    icon: IconName;
    value: string;
    label: string;
    meta?: string;
    valueClassName?: string;
    iconClassName?: string;
    iconColor?: string;
};


function StatCard({
    icon,
    value,
    label,
    meta,
    valueClassName = "text-text-primary",
    iconClassName = "bg-surface-container-highest",
    iconColor = "#5CC6E2",
}: StatCardProps) {

    const { Icon, name } = getCommonIcon(icon);

    return (
        <Card className="rounded-xl flex-1 border border-border p-2">
            <LinearGradient
                colors={[
                    "#262A31",
                    "#1C2026",
                    "transparent",
                ]}
                start={{ x: 1, y: 0 }}
                end={{ x: 0, y: 1 }}
                locations={[0, 0.3, 1]}
                className="absolute inset-0"
            />
            {/* Top */}
            <View className="flex-row items-center justify-between">
                <View
                    className={`h-7 w-7 items-center justify-center rounded-lg ${iconClassName}`}
                >
                    <Icon
                        size={15}
                        name={name}
                        color={iconColor}
                        strokeWidth={2}
                    />
                </View>

                {meta && <View className="max-w-17.5 rounded-full bg-surface-container-highest px-1.5 py-0.5">
                    <Text
                        numberOfLines={1}
                        className="font-poppins-medium text-[8px] leading-normal text-text-secondary"
                    >
                        {meta}
                    </Text>
                </View>}
            </View>

            {/* Value */}
            <View className="mt-2">
                <Text
                    className={cn(`font-poppins-semibold text-base leading-4 tracking-normal`, valueClassName)}
                >
                    {value}
                </Text>

                <Text className="font-poppins-medium text-[10px] text-text-tertiary">
                    {label}
                </Text>
            </View>
        </Card>
    );
}

function StatCardSkeleton() {
    return (
        <Card className="rounded-xl flex-1 border border-border p-2">
            <View className="flex-row items-center justify-between">
                <Skeleton className="h-7 w-7 rounded-lg" />
                <Skeleton className="h-3 w-12 rounded-full" />
            </View>
            <View className="mt-2 gap-1">
                <Skeleton className="h-4 w-14 rounded-full" />
                <Skeleton className="h-2.5 w-10 rounded-full" />
            </View>
        </Card>
    );
}

export const ProgressOverview = () => {

    const { data: user, isLoading, isError, refetch } = useUser();
    const {
        data: achievementStats,
        isLoading: isAchievementStatsLoading,
        isError: isAchievementStatsError,
    } = useAchievementStats();
    const quizExplorer = user?.quiz_explorer;
    const solved = quizExplorer?.solved.toLocaleString() ?? "—";
    const accuracy = quizExplorer
        ? `${quizExplorer.accuracy.toFixed(2)}%`
        : "—";

    if (isLoading || isAchievementStatsLoading) {
        return (
            <View className="flex-row gap-2">
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
            </View>
        );
    }

    if ((isError && !user) || (isAchievementStatsError && !achievementStats)) {
        return (
            <Card className="rounded-xl border border-border p-3">
                <View className="min-h-14 items-center justify-center">
                    <Text className="font-poppins-medium text-xs text-text-tertiary">
                        Unable to load progress overview
                    </Text>
                    <Pressable className="mt-2" onPress={() => refetch()}>
                        <Text className="font-poppins-semibold text-xs text-primary">
                            Try again
                        </Text>
                    </Pressable>
                </View>
            </Card>
        );
    }

    return (
        <View className="flex-row gap-2">
            <StatCard
                icon={"check-all"}
                value={solved}
                label="Solved"
            />

            <StatCard
                icon={"target"}
                value={accuracy}
                label="Accuracy"
                valueClassName="text-primary"
                iconClassName="bg-primary-soft"
            />

            <StatCard
                icon={"flame"}
                value={`${achievementStats?.streak ?? 0}d`}
                label="Day streak"
                meta={`Best: ${achievementStats?.longestStreak ?? 0}d`}
                iconClassName="bg-warning-soft"
                iconColor="#FBBF24"
            />
        </View>
    );
}