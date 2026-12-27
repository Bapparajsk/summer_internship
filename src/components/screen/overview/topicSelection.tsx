import { FlatList, Text, View } from "react-native";
import { SegmentedProgress } from "../../ui/progressBar";
import { PressableFeedback } from "heroui-native/pressable-feedback";
import { getCommonIcon, IconName } from "../../lib/icon";
import { SectionHeader } from "../../header/sectionHeader";
import { LinearGradient } from "expo-linear-gradient";

export type Topic = {
    id: string;
    name: string;
    questions: number;
    iconName: IconName;
    quiz: number;
};

const topics: Topic[] = [
    {
        id: "dsa",
        name: "DSA",
        questions: 42,
        iconName: "dsa",
        quiz: 10,
    },
    {
        id: "cpp",
        name: "C++",
        questions: 28,
        iconName: "cpp",
        quiz: 10,
    },
    {
        id: "java",
        name: "Java",
        questions: 31,
        iconName: "java",
        quiz: 10,
    },
    {
        id: "python",
        name: "Python",
        questions: 35,
        iconName: "python",
        quiz: 10,
    },
    {
        id: "os",
        name: "OS",
        questions: 19,
        iconName: "os",
        quiz: 10,
    },
    {
        id: "dbms",
        name: "DBMS",
        questions: 24,
        iconName: "dbms",
        quiz: 10,
    },
    {
        id: "networks",
        name: "Networks",
        questions: 18,
        iconName: "networks",
        quiz: 10,
    },
];

interface TopicCardProps {
    item: Topic;
    onPress?: () => void;
}

const TopicCard = ({ item, onPress }: TopicCardProps) => {
    const { Icon, name } = getCommonIcon(item.iconName);


    const total = item.quiz + item.questions;

    const progress = total > 0
        ? Math.round((item.quiz / total) * 100)
        : 0;

    return (
        <PressableFeedback
            className="mr-2 h-28 w-40 overflow-hidden rounded-[28px] border border-border bg-white/4 p-3"
            onPress={onPress}
        >
            <PressableFeedback.Ripple
                animation={{
                    backgroundColor: { value: '#8FA5B8' },
                    opacity: { value: [0, 0.1, 0] },
                    progress: { baseDuration: 600 },
                }}
            />
            {/* Top */}
            <View className="flex-row items-center gap-2">
                <View
                    className="relative size-9 items-center justify-center overflow-hidden rounded-full"
                >
                    {/* soft topleft to bottom right gradient primimua card */}
                    <LinearGradient
                        colors={['#8FA5B8', '#4A6D8C']}
                        start={[0, 0]}
                        end={[1, 1]}
                        className="absolute inset-0 opacity-20"
                    />
                    <Icon
                        size={17}
                        color={"#8FA5B8"}
                        strokeWidth={2}
                        name={name}
                    />

                </View>
                <View>
                    <Text
                        numberOfLines={1}
                        className={`font-poppins-semibold text-xs text-text-primary`}
                    >
                        {item.name}
                    </Text>
                </View>

            </View>

            {/* Bottom */}
            <View className="mt-auto">
                <View className="mb-2 flex-row items-center">
                    <View className="flex-1">
                        <Text className="font-poppins-medium text-[9px] leading-normal text-text-tertiary">
                            quizzes
                        </Text>
                        <Text className="font-poppins-semibold text-xs leading-normal text-primary">
                            {item.quiz}
                        </Text>
                    </View>

                    <View className="h-7 w-px bg-border" />

                    <View className="flex-1 pl-3">
                        <Text className="font-poppins-medium text-[9px] leading-normal text-text-tertiary">
                            questions
                        </Text>
                        <Text className="font-poppins-semibold text-xs leading-normal text-[#E2785C]">
                            {item.questions}
                        </Text>
                    </View>
                </View>

                <View className="h-1 overflow-hidden">
                    <SegmentedProgress progress={progress} secondaryColor="#E2785C" />
                </View>
            </View>
        </PressableFeedback>
    );
}

export const TopicSelection = ({ onPress }: { onPress?: () => void }) => {

    return (
        <View className="gap-1.5">

            <SectionHeader
                title="Choose a topic"
                rightText={`See all (${topics.length + 10})`}
                className="px-margin"
            />

            {/* Horizontal Topics */}
            <FlatList
                horizontal
                data={topics}
                keyExtractor={(item) => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 12,
                }}
                renderItem={({ item }) => (
                    <TopicCard
                        item={item}
                        onPress={onPress}
                    />
                )}
            />
        </View>
    );
}