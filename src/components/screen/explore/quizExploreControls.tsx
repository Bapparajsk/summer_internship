import { useState } from "react";
import { View } from "react-native";
import { Tabs } from "heroui-native";

type Filter = {
    id: string;
    label: string;
};

const filters: Filter[] = [
    { id: "all", label: "All" },
    { id: "c", label: "C" }, 
    { id: "java", label: "Java" },
    { id: "python", label: "Python" },
    { id: "data-structures", label: "Data Structures" },
    { id: "algorithms", label: "Algorithms" },
    { id: "database", label: "Database" },
    { id: "networking", label: "Networking" }
] as const;

function FilterCarousel() {

    const [activeTab, setActiveTab] = useState('all');

    return (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
            <Tabs.List className="bg-white/4 border border-border h-10">
                <Tabs.ScrollView>
                    <Tabs.Indicator />
                    {filters.map((filter) => {
                        const active = activeTab === filter.id;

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

export const QuizExploreControls = () => {

    return (
        <View className="gap-2.5">
            <FilterCarousel />
        </View>
    );
}