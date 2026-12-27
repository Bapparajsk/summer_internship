import { useCallback, useMemo, useState } from "react";
import { Text, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { cn } from "heroui-native/utils";
import { Dialog } from "heroui-native/dialog";
import { PressableFeedback } from "heroui-native/pressable-feedback";
import { Separator } from "heroui-native/separator";
import { Tabs } from "heroui-native/tabs";

import { QuizList } from "./quizList";

const DIFFICULTIES = ["EASY", "MEDIUM", "HARD", "EXPERT"] as const;
const COMPLETION_STATUSES = ["COMPLETED", "UNCOMPLETED"] as const;

type QuizDifficulty = (typeof DIFFICULTIES)[number];
type CompletionStatus = (typeof COMPLETION_STATUSES)[number];

type QuizFilters = {
    difficulty?: QuizDifficulty;
    completionStatus?: CompletionStatus;
};

type ActiveFilter = {
    key: "subject" | "difficulty" | "completionStatus";
    label: string;
};

type QuizFilterDialogProps = {
    isOpen: boolean;
    filters: QuizFilters;
    onFiltersChange: (filters: QuizFilters) => void;
    onClose: () => void;
};

const QuizFilterDialog = ({
    isOpen,
    filters,
    onFiltersChange,
    onClose,
}: QuizFilterDialogProps) => {
    const toggleDifficulty = (difficulty: QuizDifficulty) => {
        onFiltersChange({
            ...filters,
            difficulty: filters.difficulty === difficulty ? undefined : difficulty,
        });
    };

    const toggleCompletionStatus = (completionStatus: CompletionStatus) => {
        onFiltersChange({
            ...filters,
            completionStatus:
                filters.completionStatus === completionStatus ? undefined : completionStatus,
        });
    };

    return (
        <Dialog
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <Dialog.Portal>
                <Dialog.Overlay className="bg-black/50" />

                <Dialog.Content>
                    <Text className="font-poppins-semibold text-base text-text-primary">
                        Filter quizzes
                    </Text>

                    <Text className="font-poppins-medium text-[10px] text-text-secondary">
                        Choose one option from each category.
                    </Text>

                    <Text className="mt-4 font-poppins-semibold text-[10px] text-text-primary">
                        Difficulty
                    </Text>
                    <View className="mt-2 flex-row flex-wrap gap-2">
                        {DIFFICULTIES.map((item) => {
                            const selected = filters.difficulty === item;
                            return (
                                <PressableFeedback
                                    key={item}
                                    onPress={() => toggleDifficulty(item)}
                                    className={cn(
                                        "rounded-full border px-3 py-1.5",
                                        selected ? "border-primary bg-primary-soft" : "border-border bg-black/10"
                                    )}
                                >
                                    <Text className={cn("font-poppins-medium text-[10px]", selected ? "text-primary" : "text-text-secondary")}>
                                        {item.charAt(0) + item.slice(1).toLowerCase()}
                                    </Text>
                                </PressableFeedback>
                            );
                        })}
                    </View>

                    <Text className="mt-4 font-poppins-semibold text-[10px] text-text-primary">
                        Completed
                    </Text>
                    <View className="mt-2 flex-row flex-wrap gap-2">
                        {COMPLETION_STATUSES.map((item) => {
                            const selected = filters.completionStatus === item;
                            return (
                                <PressableFeedback
                                    key={item}
                                    onPress={() => toggleCompletionStatus(item)}
                                    className={cn(
                                        "rounded-full border px-3 py-1.5",
                                        selected ? "border-primary bg-primary-soft" : "border-border bg-black/10"
                                    )}
                                >
                                    <Text className={cn("font-poppins-medium text-[10px]", selected ? "text-primary" : "text-text-secondary")}>
                                        {item === "COMPLETED" ? "Completed" : "Uncompleted"}
                                    </Text>
                                </PressableFeedback>
                            );
                        })}
                    </View>

                </Dialog.Content>
            </Dialog.Portal>
        </Dialog>
    );
};

type QuizContainerProps = {
    subjectId?: string;
    subjectName?: string;
    onSubjectClear: () => void;
};

export const QuizContainer = ({ subjectId, subjectName, onSubjectClear }: QuizContainerProps) => {
    const [activeTab, setActiveTab] = useState('normal');
    const [filters, setFilters] = useState<QuizFilters>({});
    const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);

    const openFilterDialog = () => {
        setIsFilterDialogOpen(true);
    };

    const handleFilterDialogClose = () => {
        setIsFilterDialogOpen(false);
    };

    const activeFilters = useMemo<ActiveFilter[]>(() => [
        ...(subjectId && subjectName ? [{ key: "subject" as const, label: `Subject: ${subjectName}` }] : []),
        ...(filters.difficulty ? [{ key: "difficulty" as const, label: `Difficulty: ${filters.difficulty}` }] : []),
        ...(filters.completionStatus
            ? [{
                key: "completionStatus" as const,
                label: `Completion: ${filters.completionStatus === "COMPLETED" ? "Completed" : "Uncompleted"}`,
            }]
            : []),
    ], [subjectId, subjectName, filters]);

    const clearFilter = useCallback((key: ActiveFilter["key"]) => {
        if (key === "subject") {
            onSubjectClear();
        } else if (key === "difficulty") {
            setFilters((current) => ({ ...current, difficulty: undefined }));
        } else {
            setFilters((current) => ({ ...current, completionStatus: undefined }));
        }
    }, [onSubjectClear]);

    const clearAllFilters = useCallback(() => {
        setFilters({});
        onSubjectClear();
    }, [onSubjectClear]);

    const quizListFilters = useMemo(() => ({
        subject_id: subjectId,
        difficulty: filters.difficulty,
        completion_status: filters.completionStatus,
    }), [subjectId, filters.difficulty, filters.completionStatus]);

    return (
        <View className="gap-2">
            {/* tabs bar */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <Tabs.List className="bg-white/4 border border-border w-40">
                    <Tabs.ScrollView>
                        <Tabs.Indicator />
                        <Tabs.Trigger value="normal" className="w-1/2">
                            <Tabs.Label>
                                <Text className="font-poppins-medium text-xs">
                                    Normal
                                </Text>
                            </Tabs.Label>
                        </Tabs.Trigger>
                        <Tabs.Trigger value="room" className="w-1/2" disabled>
                            <Tabs.Label>
                                {/* <Icon name="lock" size={12}/> */}
                                <Text className="font-poppins-medium text-xs">
                                    Room
                                </Text>
                            </Tabs.Label>
                        </Tabs.Trigger>
                    </Tabs.ScrollView>
                </Tabs.List>
            </Tabs>

            {/* Header */}
            <View className="flex-row justify-between">
                <View className="justify-center">
                    <Text className="font-poppins-semibold text-xl text-text-primary">
                        Quizzes for you
                    </Text>

                    <Text className="font-poppins-medium text-[10px] text-text-tertiary">
                        Pick a challenge and start learning.
                    </Text>
                </View>

                {/* Filter */}
                <View>
                    <PressableFeedback
                        onPress={openFilterDialog}
                        className="flex-row items-center gap-1 rounded-full border border-border px-3 py-2"
                    >
                        <MaterialCommunityIcons
                            name="filter-outline"
                            size={18}
                            color="#9CA3AF"
                        />
                        <Text className="font-poppins-medium text-[10px] text-text-secondary">
                            Filter
                        </Text>
                        {activeFilters.length > 0 ? (
                            <View className="size-4 items-center justify-center rounded-full bg-primary">
                                <Text className="text-[8px] font-poppins-semibold text-white">
                                    {activeFilters.length}
                                </Text>
                            </View>
                        ) : null}
                    </PressableFeedback>
                </View>
            </View>

            {/* Active filters */}
            <Animated.View
                layout={LinearTransition
                    .springify()
                    .stiffness(200)
                    .mass(0.5)
                    .damping(20)}
                className="flex-row flex-wrap gap-1.5"
            >
                {activeFilters.map(({ key, label }) => (
                    <PressableFeedback
                        key={key}
                        className="flex-row items-center gap-1.5 px-2 py-1 bg-black/10 rounded-full border border-white/20"
                        onPress={() => clearFilter(key)}
                    >
                        <MaterialCommunityIcons
                            name="close"
                            size={14}
                            color="#9CA3AF"
                        />

                        <Text className="font-poppins-medium text-[10px] text-text-secondary">
                            {label}
                        </Text>
                    </PressableFeedback>
                ))}
                {activeFilters.length > 1 ? (
                    <PressableFeedback
                        onPress={clearAllFilters}
                        className="px-2 py-1"
                    >
                        <Text className="font-poppins-semibold text-[10px] text-primary">
                            Clear all
                        </Text>
                    </PressableFeedback>
                ) : null}
            </Animated.View>

            {/* Separator if there are active filters */}
            {activeFilters.length > 0 ? <Separator /> : null}

            {/* Quiz list */}
            <QuizList {...quizListFilters} />

            {/* Tag Dialog */}
            <QuizFilterDialog
                isOpen={isFilterDialogOpen}
                filters={filters}
                onFiltersChange={setFilters}
                onClose={handleFilterDialogClose}
            />
        </View>
    );
};