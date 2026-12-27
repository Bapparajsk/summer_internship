import { Fragment, useRef } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { BottomSheet, Button, Card, Chip, Skeleton, type BottomSheetRef } from "heroui-native";
import { MaterialIcons } from "@expo/vector-icons";

import { useQuizHistory } from "@/hooks/queries/use-quiz-history";
import type { QuizHistoryItem } from "@/types/quiz";
import { SectionHeader } from "../../header/sectionHeader";
import { FontAwesome6, Octicons } from "../../lib/icon";

const difficultyColor: Record<NonNullable<QuizHistoryItem["difficulty"]>, string> = {
    EASY: "#22C55E",
    MEDIUM: "#EAB308",
    HARD: "#EF4444",
    EXPERT: "#A855F7",
};

const statusLabel: Record<QuizHistoryItem["status"], string> = {
    COMPLETED: "Completed",
    IN_PROGRESS: "In progress",
    ABANDONED: "Abandoned",
};

function formatDate(value: string | null) {
    if (!value) return "Not finished";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function formatDateTime(value: string | null) {
    if (!value) return "Not finished";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

function formatElapsedDuration(startedAt: string, completedAt: string | null, maxDurationMinutes?: number) {
    if (!completedAt) return null;

    const started = new Date(startedAt);
    const completed = new Date(completedAt);
    if (Number.isNaN(started.getTime()) || Number.isNaN(completed.getTime())) return null;

    const totalSeconds = Math.max(0, Math.floor((completed.getTime() - started.getTime()) / 1000));
    const maxDurationSeconds =
        typeof maxDurationMinutes === "number" && Number.isFinite(maxDurationMinutes)
            ? Math.max(0, maxDurationMinutes * 60)
            : null;

    if (maxDurationSeconds !== null && totalSeconds > maxDurationSeconds) {
        return `${maxDurationMinutes}m`;
    }

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
}

function QuizHistoryItemCard({ item }: { item: QuizHistoryItem }) {
    const difficulty = item.difficulty ?? "MEDIUM";
    const accuracy = Number.isFinite(item.accuracy) ? item.accuracy : 0;
    const isRetake = item.isFirstAttempt === false;
    const score = isRetake ? 0 : item.score;
    const notAttempted =
        item.notAttempted ?? Math.max(0, item.totalQuestions - item.answered);
    const elapsedDuration = formatElapsedDuration(item.startedAt, item.completedAt, item.duration);

    return (
        <View className="mb-2 rounded-[26px] border border-border-subtle bg-surface-container-lowest/50 p-3">
            <View className="flex-row items-start justify-between">
                <View className="mr-3 flex-1">
                    <Text numberOfLines={1} className="font-poppins-semibold text-sm text-text-primary">
                        {item.title}
                    </Text>
                    {item.chapter ? (
                        <Text numberOfLines={1} className="mt-0.5 font-poppins-medium text-[10px] text-text-tertiary">
                            {item.chapter}
                        </Text>
                    ) : null}
                    {item.description ? (
                        <Text numberOfLines={2} className="mt-1.5 font-poppins-medium text-[9px] leading-4 text-text-secondary">
                            {item.description}
                        </Text>
                    ) : null}
                </View>

                <View
                    className="rounded-full px-2.5 py-1"
                    style={{ backgroundColor: `${difficultyColor[difficulty]}15` }}
                >
                    <Text
                        className="font-poppins-semibold text-[8px] uppercase leading-normal"
                        style={{ color: difficultyColor[difficulty] }}
                    >
                        {difficulty}
                    </Text>
                </View>
            </View>

            <View className="mt-3 flex-row items-center justify-between">
                <View className="flex-row items-center gap-1.5">
                    <Chip size="sm" variant="soft" color={item.status === "COMPLETED" ? "success" : "warning"}>
                        <Chip.Label className="font-poppins-semibold text-[9px] leading-normal">
                            {statusLabel[item.status]}
                        </Chip.Label>
                    </Chip>
                    {item.subject ? (
                        <Chip size="sm" variant="soft" className="bg-primary/10">
                            <Chip.Label className="font-poppins-medium text-[9px] leading-normal text-primary">
                                {item.subject.name}
                            </Chip.Label>
                        </Chip>
                    ) : null}
                    {item.isFirstAttempt !== undefined ? (
                        <Chip size="sm" variant="soft" className="bg-surface-container-high">
                            <Chip.Label className="font-poppins-medium text-[9px] leading-normal text-text-secondary">
                                {item.isFirstAttempt ? "First attempt" : "Retake"}
                            </Chip.Label>
                        </Chip>
                    ) : null}
                </View>

                <Text className="font-poppins-medium text-[9px] text-text-tertiary">
                    {formatDate(item.completedAt)}
                </Text>
            </View>

            <View className="mt-3 flex-row flex-wrap gap-1.5">
                <Chip size="sm" variant="soft" className="border border-warning/30 bg-warning/10">
                    <FontAwesome6 name="bolt" size={9} color="#FACC15" />
                    {isRetake ? (
                        <Chip.Label className="font-poppins-semibold text-[9px] leading-normal text-warning line-through opacity-60">
                            {item.quizPoint ?? 0} XP
                        </Chip.Label>
                    ) : null}
                    <Chip.Label className="font-poppins-semibold text-[9px] leading-normal text-warning">
                        {score} XP
                    </Chip.Label>
                </Chip>
                <Chip size="sm" variant="soft" className="border border-primary/30 bg-primary/10">
                    <Chip.Label className="font-poppins-semibold text-[9px] leading-normal text-primary">
                        {accuracy.toFixed(1)}% accuracy
                    </Chip.Label>
                </Chip>
                <Chip size="sm" variant="soft" className="bg-surface-container-high">
                    <Chip.Label className="font-poppins-medium text-[9px] leading-normal text-success">
                        {item.correct} correct
                    </Chip.Label>
                </Chip>
                <Chip size="sm" variant="soft" className="bg-surface-container-high">
                    <Chip.Label className="font-poppins-medium text-[9px] leading-normal text-danger">
                        {item.incorrect} incorrect
                    </Chip.Label>
                </Chip>
                <Chip size="sm" variant="soft" className="bg-surface-container-high">
                    <Chip.Label className="font-poppins-medium text-[9px] leading-normal text-text-secondary">
                        {item.answered}/{item.totalQuestions} answered
                    </Chip.Label>
                </Chip>
                <Chip size="sm" variant="soft" className="bg-surface-container-high">
                    <Chip.Label className="font-poppins-medium text-[9px] leading-normal text-text-secondary">
                        {notAttempted} not attempted
                    </Chip.Label>
                </Chip>
                {item.duration ? (
                    <Chip size="sm" variant="soft" className="border border-primary/20 bg-primary/10">
                        <Octicons name="clock" size={9} color="#5CC6E2" />
                        <Chip.Label className="font-poppins-semibold text-[9px] leading-normal text-primary">
                            {item.duration} min quiz
                        </Chip.Label>
                    </Chip>
                ) : null}
                {elapsedDuration ? (
                    <Chip size="sm" variant="soft" className="border border-primary/20 bg-primary/10">
                        <Octicons name="stopwatch" size={9} color="#5CC6E2" />
                        <Chip.Label className="font-poppins-semibold text-[9px] leading-normal text-primary">
                            {elapsedDuration}
                        </Chip.Label>
                    </Chip>
                ) : null}
            </View>

            <View className="mt-3 border-t border-border-subtle pt-2">
                <View className="flex-row items-center justify-between">
                    <Text className="font-poppins-medium text-[8px] text-text-tertiary">Started</Text>
                    <Text className="font-poppins-medium text-[8px] text-text-secondary">
                        {formatDateTime(item.startedAt)}
                    </Text>
                </View>
                <View className="mt-1 flex-row items-center justify-between">
                    <Text className="font-poppins-medium text-[8px] text-text-tertiary">Completed</Text>
                    <Text className="font-poppins-medium text-[8px] text-text-secondary">
                        {formatDateTime(item.completedAt)}
                    </Text>
                </View>
                {item.quizId ? (
                    <Text numberOfLines={1} className="mt-1.5 font-poppins-medium text-[7px] text-text-tertiary">
                        {item.attemptId} · Quiz {item.quizId}
                    </Text>
                ) : null}
            </View>
        </View>
    );
}

export function QuizHistorySection() {
    const sheetRef = useRef<BottomSheetRef>(null);
    const {
        data,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        refetch,
    } = useQuizHistory();

    const history = data?.pages.flatMap((page) => page.data) ?? [];
    const previewHistory = history.slice(0, 3);

    return (
        <Fragment>
            <View className="gap-3">
                <SectionHeader
                    title="Quiz History"
                    startEndIcon={<Octicons name="history" size={16} color="#8FA5B8" />}
                    rightText={history.length > 0 ? "View all" : undefined}
                    rightIcon={<FontAwesome6 name="angle-right" size={12} color="#5CC6E2" />}
                    onRightPress={() => sheetRef.current?.present()}
                />

                {isLoading ? (
                    <Card className="rounded-[34px] border border-border bg-white/4">
                        <Card.Body className="gap-3">
                            {[0, 1, 2].map((item) => (
                                <Skeleton key={item} className="h-24 w-full rounded-2xl" />
                            ))}
                        </Card.Body>
                    </Card>
                ) : isError ? (
                    <View className="items-center rounded-[34px] border border-border bg-white/4 px-4 py-8">
                        <MaterialIcons name="error-outline" size={24} color="#F87171" />
                        <Text className="mt-2 text-center font-poppins-medium text-xs text-danger">
                            {error.message}
                        </Text>
                        <Text
                            onPress={() => refetch()}
                            className="mt-3 font-poppins-semibold text-xs text-primary"
                        >
                            Retry
                        </Text>
                    </View>
                ) : history.length === 0 ? (
                    <View className="items-center rounded-[34px] border border-border bg-white/4 px-4 py-8">
                        <MaterialIcons name="history" size={24} color="#718096" />
                        <Text className="mt-2 text-center font-poppins-medium text-xs text-text-secondary">
                            No quiz attempts yet
                        </Text>
                    </View>
                ) : (
                    <Card className="rounded-[34px] border border-border bg-white/4 p-2">
                        <Card.Body>
                            {previewHistory.map((item) => (
                                <QuizHistoryItemCard key={item.attemptId} item={item} />
                            ))}
                            {/* view all button */}
                            {history.length > 3 ? (
                                <Button
                                    onPress={() => sheetRef.current?.present()}
                                    variant="ghost"
                                >
                                    <Text
                                        className="font-poppins-semibold text-xs text-primary"
                                    >
                                        View all attempts
                                    </Text>
                                </Button>

                            ) : null}
                        </Card.Body>
                    </Card>
                )}
            </View>

            <BottomSheet ref={sheetRef} detents={[0.95]}>
                <BottomSheet.Content className="h-full">
                    <View className="flex-row items-center justify-between py-3">
                        <View>
                            <Text className="font-poppins-semibold text-sm text-text-primary">
                                Quiz History
                            </Text>
                            <Text className="mt-0.5 font-poppins-light text-[10px] text-text-tertiary">
                                {history.length > 0
                                    ? `${history.length}${hasNextPage ? "+" : ""} attempts`
                                    : "All quiz attempts"}
                            </Text>
                        </View>
                    </View>
                    
                    {isLoading ? (
                        <View className="flex-1 items-center justify-center">
                            <ActivityIndicator />
                        </View>
                    ) : isError ? (
                        <View className="flex-1 items-center justify-center px-4">
                            <MaterialIcons name="error-outline" size={24} color="#F87171" />
                            <Text className="mt-2 text-center font-poppins-medium text-xs text-danger">
                                {error.message}
                            </Text>
                            <Text
                                onPress={() => refetch()}
                                className="mt-3 font-poppins-semibold text-xs text-primary"
                            >
                                Retry
                            </Text>
                        </View>
                    ) : history.length === 0 ? (
                        <View className="flex-1 items-center justify-center px-4">
                            <MaterialIcons name="history" size={24} color="#718096" />
                            <Text className="mt-2 text-center font-poppins-medium text-xs text-text-secondary">
                                No quiz attempts yet
                            </Text>
                        </View>
                    ) : null}
                    <ScrollView
                        className="flex-1"
                        showsVerticalScrollIndicator={false}
                        onScroll={({ nativeEvent }) => {
                            const reachedBottom =
                                nativeEvent.layoutMeasurement.height +
                                nativeEvent.contentOffset.y >=
                                nativeEvent.contentSize.height - 80;

                            if (reachedBottom && hasNextPage && !isFetchingNextPage) {
                                fetchNextPage();
                            }
                        }}
                        scrollEventThrottle={200}
                    >
                        {history.map((item) => (
                            <QuizHistoryItemCard key={item.attemptId} item={item} />
                        ))}

                        {isFetchingNextPage ? (
                            <View className="py-4">
                                <ActivityIndicator />
                            </View>
                        ) : null}
                        <View className="h-6" />
                    </ScrollView>
                </BottomSheet.Content>
            </BottomSheet>
        </Fragment>
    );
}
