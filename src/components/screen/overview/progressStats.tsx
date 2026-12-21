import { Pressable, Text, View } from "react-native";
import { Card, Skeleton } from "heroui-native";
import { cn } from "heroui-native/utils";
import { FontAwesome6, Ionicons, MaterialCommunityIcons } from "../../lib/icon";
import { SectionHeader } from "../../header/sectionHeader";
import { LinearGradient } from "expo-linear-gradient";
import { useUser } from "@/hooks/queries/use-user";
import { useAchievementStats } from "@/hooks/queries/use-achievement-stats";
import { useWeeklyActivity } from "@/hooks/queries/use-weekly-activity";

interface ProgressStat {
    label: string;
    value?: number;
    parentage?: number
    meta: string;
    type: "solved" | "accuracy" | "streak";
}

const IconWrapper = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    return (
        <View className="h-7 w-7 items-center justify-center rounded-lg bg-surface-container-highest">
            {children}
        </View>
    );
}

const StatIcon = ({
    type,
}: {
    type: ProgressStat["type"];
}) => {
    if (type === "solved") {
        return (
            <IconWrapper>
                <FontAwesome6 name="list-check" size={14} color="#8FA5B8" />
            </IconWrapper>
        );
    }

    if (type === "accuracy") {
        return (
            <IconWrapper>
                <MaterialCommunityIcons name="target" size={17} color="#5CC6E2" />
            </IconWrapper>
        );
    }

    return (
        <IconWrapper>
            <FontAwesome6 name="fire-flame-curved" size={14} color="#FBBF24" />
        </IconWrapper>
    );
}

const ProgressCard = ({
    stat,
}: {
    stat: ProgressStat;
}) => {
    const isAccuracy = stat.type === "accuracy";
    const isStreak = stat.type === "streak";

    return (
        <Card className="rounded-xl flex-1 border border-border p-2.5">
            <LinearGradient
                colors={[
                    "#262A31",
                    "#1C2026",
                    "transparent",
                ]}
                locations={[0, 0.5, 1]}
                className="absolute inset-0"
            />

            <Card.Body>
                <View className="flex-row items-center gap-1.5">
                    <StatIcon type={stat.type} />
                    <Text
                        className={cn("font-poppins-semibold text-base tracking-tight",
                            {
                                "text-primary" : isAccuracy,
                                "text-warning" : isStreak,
                                "text-text-primary" : !isAccuracy && !isStreak
                            },
                        )}
                    >
                        {stat.value !== undefined
                            ? stat.value.toLocaleString()
                            : stat.parentage !== undefined
                                ? `${stat.parentage}%`
                                : "—"}
                    </Text>
                </View>

                <View className="mt-2">
                    <Text className="font-poppins-semibold text-[10px] text-text-secondary">
                        {stat.label}
                    </Text>

                    <Text
                        className={cn("font-poppins-medium text-[8px] leading-px",
                            isAccuracy ? "text-primary" : isStreak ? "text-warning" : "text-text-tertiary")}
                    >
                        {stat.meta}
                    </Text>
                </View>
            </Card.Body>
        </Card>
    );
}

export const ProgressStats = () => {
    const {
        data: user,
        isLoading: isUserLoading,
        isError: isUserError,
    } = useUser();
    const {
        data: achievementStats,
        isLoading: isAchievementStatsLoading,
        isError: isAchievementStatsError,
    } = useAchievementStats();
    const {
        data: weeklyActivity,
        isLoading: isActivityLoading,
    } = useWeeklyActivity();

    const quizExplorer = user?.quiz_explorer;
    const isLoading =
        isUserLoading ||
        isAchievementStatsLoading ||
        isActivityLoading;
    const isError =
        (isUserError && !user) ||
        (isAchievementStatsError && !achievementStats);

    const solvedThisWeek = weeklyActivity?.reduce(
        (total, activity) => total + activity.count,
        0,
    );

    const stats: ProgressStat[] = [
        {
            label: "Solved",
            value: quizExplorer?.solved,
            meta: solvedThisWeek !== undefined
                ? `+${solvedThisWeek} this week`
                : "This week",
            type: "solved",
        },
        {
            label: "Accuracy",
            parentage: quizExplorer
                ? Math.round(quizExplorer.accuracy)
                : undefined,
            meta: "Overall accuracy",
            type: "accuracy",
        },
        {
            label: "Day streak",
            value: achievementStats?.streak,
            meta: `Best: ${achievementStats?.longestStreak ?? 0} days`,
            type: "streak",
        },
    ];

    return (
        <View className="gap-3">
            {/* Header */}
            <SectionHeader
                title="Your progress"
                rightText="View stats"
                rightIcon={<Ionicons name="trending-up" size={16} color="#5CC6E2" />}
            />

            {/* Stats */}
            {isLoading ? (
                <View className="flex-row gap-2.5">
                    {[0, 1, 2].map((index) => (
                        <Card
                            key={index}
                            className="h-24 flex-1 rounded-xl border border-border p-2.5"
                        >
                            <Skeleton className="h-7 w-7 rounded-lg" />
                            <Skeleton className="mt-3 h-4 w-12 rounded-full" />
                            <Skeleton className="mt-2 h-2.5 w-14 rounded-full" />
                        </Card>
                    ))}
                </View>
            ) : isError ? (
                <Card className="rounded-xl border border-border p-3">
                    <View className="min-h-14 items-center justify-center">
                        <Text className="font-poppins-medium text-xs text-text-tertiary">
                            Unable to load progress
                        </Text>
                        <View className="mt-2" >
                            <Text className="font-poppins-semibold text-xs text-primary">
                                Try again
                            </Text>
                        </View>
                    </View>
                </Card>
            ) : (
                <View className="flex-row gap-2.5">
                    {stats.map((stat) => (
                        <ProgressCard
                            key={stat.type}
                            stat={stat}
                        />
                    ))}
                </View>
            )}
        </View>
    );
}
