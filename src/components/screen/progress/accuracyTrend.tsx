import { useMemo } from "react";
import { View } from "react-native";
import { AccuracyTrendChart } from "./accuracyTrendChart";
import { AccuracyTrendEmpty } from "./accuracyTrendEmpty";
import { AccuracyTrendHeader } from "./accuracyTrendHeader";
import { AccuracyPoint } from "./accuracyTrend.types";
import {
    DEFAULT_DATA,
    PROGRESS_COLORS,
    getChange,
    getProgressLevel,
    mapWeeklyActivityToChartData,
    sanitizeData,
} from "./accuracyTrend.utils";
import { useWeeklyActivity } from "@/hooks/queries/use-weekly-activity";

export type { AccuracyPoint } from "./accuracyTrend.types";

type AccuracyTrendProps = {
    data?: AccuracyPoint[];
    periodLabel?: string;
};

export function AccuracyTrend({
    data = DEFAULT_DATA,
    periodLabel = "vs. previous period",
}: AccuracyTrendProps) {
    const { data: weeklyActivity, isLoading, isError, refetch } = useWeeklyActivity();

    const chartData = useMemo(() => {
        if (weeklyActivity !== undefined) {
            return mapWeeklyActivityToChartData(weeklyActivity);
        }

        return data;
    }, [data, weeklyActivity]);

    const safeData = useMemo(() => sanitizeData(chartData), [chartData]);

    const currentAccuracy = safeData.at(-1)?.value ?? 0;
    const prevAccuracy = safeData.at(-2)?.value ?? 0;

    const change = getChange(safeData);

    const progressLevel = getProgressLevel(currentAccuracy, prevAccuracy);
    const colors = PROGRESS_COLORS[progressLevel];

    if (isLoading) {
        return <AccuracyTrendEmpty isLoading />;
    }

    if (isError && weeklyActivity === undefined) {
        return <AccuracyTrendEmpty isError onRetry={() => refetch()} />;
    }

    if (!safeData.length) {
        return <AccuracyTrendEmpty />;
    }

    return (
        <View>
            <View className="rounded-[34px] border border-border bg-white/4 p-4">
                <AccuracyTrendHeader
                    currentAccuracy={currentAccuracy}
                    change={change}
                    periodLabel={periodLabel}
                />

                <AccuracyTrendChart data={safeData} colors={colors} />
            </View>
        </View>
    );
}
