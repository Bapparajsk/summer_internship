import { useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Tabs } from "heroui-native/tabs";

import { useSubjects } from "@/hooks/queries/use-subjects";

type FilterCarouselProps = {
    onSubjectChange: (subjectId: string | undefined) => void;
};

function FilterCarousel({ onSubjectChange }: FilterCarouselProps) {
    const { data, isLoading, isError, error, refetch } = useSubjects();
    const [activeTab, setActiveTab] = useState('all');

    if (isLoading) {
        return (
            <View className="h-10 items-center justify-center rounded-lg border border-border bg-white/4">
                <ActivityIndicator size="small" />
            </View>
        );
    }

    if (isError) {
        return (
            <View className="h-10 flex-row items-center justify-center rounded-lg border border-border bg-white/4">
                <Text className="font-poppins-medium text-xs text-danger">
                    {error.message}
                </Text>
                <Text
                    onPress={() => refetch()}
                    className="ml-2 font-poppins-semibold text-xs text-primary"
                >
                    Retry
                </Text>
            </View>
        );
    }

    const subjects = data?.data ?? [];
    const filters = [
        { id: "all", label: "All" },
        ...subjects.map((subject) => ({
            id: subject.id,
            label: subject.name,
        })),
    ];
    const activeValue = filters.some((filter) => filter.id === activeTab)
        ? activeTab
        : "all";

    return (
        <Tabs
            value={activeValue}
            onValueChange={(value) => {
                setActiveTab(value);
                onSubjectChange(value === "all" ? undefined : value);
            }}
        >
            <Tabs.List className="bg-white/4 border border-border h-10">
                <Tabs.ScrollView>
                    <Tabs.Indicator />
                    {filters.map((filter) => {
                        const active = activeValue === filter.id;

                        return (
                            <Tabs.Trigger
                                key={filter.id}
                                value={filter.id}
                            >
                                <Tabs.Label
                                    className={`font-poppins-medium text-xs items-center ${active
                                        ? "text-primary"
                                        : "text-text-secondary"
                                        }`}
                                >
                                    {filter.label}
                                </Tabs.Label>
                            </Tabs.Trigger>
                        );
                    })}
                </Tabs.ScrollView>
            </Tabs.List>
        </Tabs>
    );
}

export const QuizExploreControls = ({ onSubjectChange }: FilterCarouselProps) => {

    return (
        <View className="gap-2.5">
            <FilterCarousel onSubjectChange={onSubjectChange} />
        </View>
    );
}