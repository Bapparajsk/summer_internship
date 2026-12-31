import { MaterialIcons } from "@expo/vector-icons";
import { Chip, cn, PressableFeedback } from "heroui-native";
import { Text, View } from "react-native";
import { QuizListItem } from "@/types/quiz";
import { getQuizIcon } from "../lib/icon/quiz";

export type QuizCardProps = QuizListItem & {
    onPress?: () => void;
};

const difficultyColor: Record<QuizListItem["difficulty"], string> = {
    EASY: "#22C55E",
    MEDIUM: "#EAB308",
    HARD: "#EF4444",
    EXPERT: "#A855F7",
};

export function QuizCard({
    title,
    chapter,
    description,
    difficulty,
    subject,
    randomize_quiz,
    randomize_quiz_question,
    point,
    show_correct_answers,
    isCompleted,
    duration,
    _count,
    onPress,
}: QuizCardProps) {
    const { Icon, name: iconName } = getQuizIcon(subject.icon ?? "default");
    const questionCount = _count.questions;

    return (
        <View className="relative mb-3 overflow-hidden rounded-[28px] border border-white/10 bg-white/4 p-3">
            <View className="flex-row items-center justify-between">
                <View className="flex-1 flex-row items-center">
                    <Icon name={iconName} size={20} color="#22D3EE" />
                    <Text
                        numberOfLines={2}
                        className="ml-1.5 flex-1 text-xs font-poppins-medium text-text-tertiary"
                    >
                        {chapter}
                    </Text>
                </View>

                <View
                    className="rounded-full px-2.5 py-1"
                    style={{
                        backgroundColor: `${difficultyColor[difficulty]}15`,
                    }}
                >
                    <Text
                        className="text-[8px] font-poppins-semibold uppercase leading-normal"
                        style={{ color: difficultyColor[difficulty] }}
                    >
                        {difficulty}
                    </Text>
                </View>
            </View>

            <View className="mt-2">
                <Text
                    numberOfLines={1}
                    className="text-sm font-poppins-semibold tracking-tight text-text-primary"
                >
                    {title}
                </Text>
                {description && (
                    <Text
                        numberOfLines={3}
                        className="text-[10px] font-poppins-medium text-text-tertiary"
                    >
                        {description}
                    </Text>
                )}

                <View className="mt-2 flex-row flex-wrap gap-1.5">
                    {isCompleted && (
                        <Chip
                            size="sm"
                            variant="soft"
                            color="success"
                            className="border border-success/50"
                        >
                            <View className="size-1.5 rounded-full bg-success" />
                            <Chip.Label className="text-[10px] font-poppins-semibold leading-normal text-success">
                                Completed
                            </Chip.Label>
                        </Chip>
                    )}

                    <Chip
                        size="sm"
                        variant="soft"
                        className={isCompleted ? "bg-surface-container-high" : "bg-primary/10"}
                    >
                        <MaterialIcons
                            name="emoji-events"
                            size={12}
                            color={isCompleted ? "#A1A1AA" : "#5CC6E2"}
                        />
                        <Chip.Label className={cn("ml-1 text-[10px] font-poppins-semibold leading-normal", isCompleted ? "text-text-secondary line-through" : "text-primary")}>
                            {point} points
                        </Chip.Label>
                    </Chip>

                    <Chip
                        size="sm"
                        variant="soft"
                        className="bg-primary/10"
                    >
                        <MaterialIcons
                            name="category"
                            size={12}
                            color="#5CC6E2"
                        />
                        <Chip.Label className="ml-1 text-[10px] font-poppins-semibold leading-normal text-primary">
                            {subject.name}
                        </Chip.Label>
                    </Chip>

                    <Chip
                        size="sm"
                        variant="soft"
                        className="bg-surface-container-high"
                    >
                        <MaterialIcons
                            name={randomize_quiz ? "shuffle" : "format-list-numbered"}
                            size={12}
                            color="#A1A1AA"
                        />
                        <Chip.Label className="ml-1 text-[10px] font-poppins-medium leading-normal text-text-secondary">
                            Questions: {randomize_quiz ? "Shuffled" : "Fixed"}
                        </Chip.Label>
                    </Chip>

                    <Chip
                        size="sm"
                        variant="soft"
                        className="bg-surface-container-high"
                    >
                        <MaterialIcons
                            name="format-list-bulleted"
                            size={12}
                            color="#A1A1AA"
                        />
                        <Chip.Label className="ml-1 text-[10px] font-poppins-medium leading-normal text-text-secondary">
                            Options: {randomize_quiz_question ? "Shuffled" : "Fixed"}
                        </Chip.Label>
                    </Chip>

                    <Chip
                        size="sm"
                        variant="soft"
                        className="bg-surface-container-high"
                    >
                        <MaterialIcons
                            name={show_correct_answers ? "visibility" : "visibility-off"}
                            size={12}
                            color="#A1A1AA"
                        />
                        <Chip.Label className="ml-1 text-[10px] font-poppins-medium leading-normal text-text-secondary">
                            Answers: {show_correct_answers ? "Shown" : "Hidden"}
                        </Chip.Label>
                    </Chip>
                </View>
            </View>

            <View className="mt-4 flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <View className="flex-row items-center">
                        <MaterialIcons
                            name="quiz"
                            size={12}
                            color="#71717A"
                        />
                        <Text className="ml-1 text-[10px] font-poppins-medium text-text-tertiary">
                            {questionCount} Qs
                        </Text>
                    </View>

                    <Text className="mx-2 text-text-tertiary">·</Text>

                    <View className="flex-row items-center">
                        <MaterialIcons
                            name="schedule"
                            size={12}
                            color="#71717A"
                        />
                        <Text className="ml-1 text-[10px] font-poppins-medium text-text-tertiary">
                            {duration} min
                        </Text>
                    </View>
                </View>

                <PressableFeedback
                    onPress={onPress}
                    className="flex-row items-center rounded-xl bg-primary/10 px-3.5 py-2"
                >
                    <Text className="text-xs font-poppins-semibold text-white">
                        Start
                    </Text>
                    <MaterialIcons
                        name="arrow-forward"
                        size={16}
                        color="#FFFFFF"
                        style={{ marginLeft: 4 }}
                    />
                </PressableFeedback>
            </View>
        </View>
    );
}
