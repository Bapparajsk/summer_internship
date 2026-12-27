import { useState } from "react";
import { Text, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { cn } from "heroui-native/utils";
import { Dialog } from "heroui-native/dialog";
import { PressableFeedback } from "heroui-native/pressable-feedback";
import { Separator } from "heroui-native/separator";
import { Tabs } from "heroui-native/tabs";

import { QuizList } from "./quizList";
import If from "@/components/lib/if";

type QuizFilterDialogProps = {
    isOpen: boolean;
    difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT" | undefined;
    onDifficultyChange: (difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT" | undefined) => void;
    completionStatus: "COMPLETED" | "UNCOMPLETED" | undefined;
    onCompletionStatusChange: (completionStatus: "COMPLETED" | "UNCOMPLETED" | undefined) => void;
    onClose: () => void;
};

const QuizFilterDialog = ({
    isOpen,
    difficulty,
    onDifficultyChange,
    completionStatus,
    onCompletionStatusChange,
    onClose,
}: QuizFilterDialogProps) => {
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
                        {(["EASY", "MEDIUM", "HARD", "EXPERT"] as const).map((item) => {
                            const selected = difficulty === item;
                            return (
                                <PressableFeedback
                                    key={item}
                                    onPress={() => onDifficultyChange(selected ? undefined : item)}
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
                        {(["COMPLETED", "UNCOMPLETED"] as const).map((item) => {
                            const selected = completionStatus === item;
                            return (
                                <PressableFeedback
                                    key={item}
                                    onPress={() => onCompletionStatusChange(selected ? undefined : item)}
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
    const [difficultyFilter, setDifficultyFilter] = useState<"EASY" | "MEDIUM" | "HARD" | "EXPERT">();
    const [completionStatusFilter, setCompletionStatusFilter] = useState<"COMPLETED" | "UNCOMPLETED">();
    const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);

    const openFilterDialog = () => {
        setIsFilterDialogOpen(true);
    };

    const handleFilterDialogClose = () => {
        setIsFilterDialogOpen(false);
    };

    const activeFilterCount =
        (subjectId ? 1 : 0) +
        (difficultyFilter ? 1 : 0) +
        (completionStatusFilter ? 1 : 0);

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
                        {activeFilterCount > 0 ? (
                            <View className="size-4 items-center justify-center rounded-full bg-primary">
                                <Text className="text-[8px] font-poppins-semibold text-white">
                                    {activeFilterCount}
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
                {[
                    ...(subjectId && subjectName ? [`Subject: ${subjectName}`] : []),
                    ...(difficultyFilter ? [`Difficulty: ${difficultyFilter}`] : []),
                    ...(completionStatusFilter
                        ? [`Completion: ${completionStatusFilter === "COMPLETED" ? "Completed" : "Uncompleted"}`]
                        : []),

                ].map((label) => (
                    <PressableFeedback
                        key={label}
                        className="flex-row items-center gap-1.5 px-2 py-1 bg-black/10 rounded-full border border-white/20"
                        onPress={() => {
                            if (label.startsWith("Subject:")) {
                                onSubjectClear();
                            } else if (label.startsWith("Difficulty:")) {
                                setDifficultyFilter(undefined);
                            } else {
                                setCompletionStatusFilter(undefined);
                            }
                        }}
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
            </Animated.View>

            {/* Separator if there are active filters */}
            <If condition={activeFilterCount > 0}>
                <If.Then>
                    <Separator />
                </If.Then>
            </If>

            {/* Quiz list */}
            <QuizList
                subject_id={subjectId}
                difficulty={difficultyFilter}
                completion_status={completionStatusFilter}
            />

            {/* Tag Dialog */}
            <QuizFilterDialog
                isOpen={isFilterDialogOpen}
                difficulty={difficultyFilter}
                onDifficultyChange={setDifficultyFilter}
                completionStatus={completionStatusFilter}
                onCompletionStatusChange={setCompletionStatusFilter}
                onClose={handleFilterDialogClose}
            />
        </View>
    );
};