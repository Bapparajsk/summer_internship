import { Text, View } from "react-native";
import { Skeleton } from "heroui-native/skeleton";
import { Card } from "heroui-native/card";
import { useQuizzes } from "@/hooks/queries/use-quizzes";
import { FlashList } from "@shopify/flash-list";
import { QuizCard } from "@/components/quiz";
import { useRouter } from "expo-router";
import type { GetQuizzesParams } from "@/services/quiz.service";
import { ExploreLoading } from "@/components/ui/loading";
import { Feather } from "@expo/vector-icons";

export const QuizList = (filters: Omit<GetQuizzesParams, "limit" | "cursor"> = {}) => {
    const {
        data,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        refetch,
    } = useQuizzes(filters);

    const router = useRouter();

    const quizzes = data?.pages.flatMap((page) => page.data) ?? [];

    if (isLoading) {
        return (
            <View className="gap-3">
                {[0, 1, 2].map((item) => (
                    <Card key={item} className="rounded-[24px] border border-border bg-white/4 p-3">
                        <Card.Body className="gap-3">
                            <Skeleton className="h-5 w-3/5 rounded-full" />
                            <Skeleton className="h-20 w-full rounded-2xl" />
                            <Skeleton className="h-4 w-2/5 rounded-full" />
                        </Card.Body>
                    </Card>
                ))}
            </View>
        );
    }

    if (isError) {
        return (
            <View>
                <Text>{error.message}</Text>
                <Text onPress={() => refetch()}>Retry</Text>
            </View>
        );
    }

    return (
        <FlashList
            data={quizzes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
                <QuizCard
                    {...item}
                    onPress={() => {
                        router.push({
                            pathname: "/quiz/game",
                            params: {
                                quizId: item.id,
                                title: item.title,
                                chapter: item.chapter,
                                questionCount: item._count.questions,
                                durationMinutes: item.duration,
                                difficulty: item.difficulty,
                            },
                        })
                    }}
                />
            )}
            onEndReached={() => {
                if (hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            }}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
                <View className="min-h-55 items-center justify-center rounded-[24px] border border-border bg-white/4 px-6">
                    <Feather
                        name="search"
                        size={28}
                        color="#718096"
                    />
                    <Text className="mt-3 font-poppins-semibold text-sm text-text-primary">
                        No quizzes found
                    </Text>
                    <Text className="mt-1 text-center font-poppins-medium text-xs text-text-tertiary">
                        Try changing your filters or check back later.
                    </Text>
                </View>
            }
            ListFooterComponent={
                isFetchingNextPage ? (
                    <View className="items-center py-4">
                        <ExploreLoading compact />
                    </View>
                ) : null
            }
        />
    );
}