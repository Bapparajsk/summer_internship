import { QuizDifficulty } from "@/types/quiz";
import { Text, View } from "react-native";

export type RoomInfoHeaderProps = {
    hostName?: string;
    title: string;
    chapter: string;
    questionCount: number;
    durationMinutes: number;
    difficulty: QuizDifficulty;
}

const verifyInfo = (info: string) => {
    const data = JSON.parse(info) as RoomInfoHeaderProps;

    const isCorrect = data && data.title && data.chapter && data.questionCount !== undefined && data.durationMinutes !== undefined && data.difficulty !== undefined;

    return { isCorrect, data };
}

export function RoomInfoHeader({headerInfo}: {headerInfo: string}) {
    const { isCorrect, data } = verifyInfo(headerInfo);

    if (!isCorrect || !data) {
        return (
            <View className="items-center px-4">
                <Text className="mb-2 text-center font-poppins-semibold text-xl tracking-tight text-text-primary">
                    Invalid Room Info
                </Text>
            </View>
        );
    }

    const { hostName, title, chapter, questionCount, durationMinutes, difficulty } = data;
    return (
        <View className="items-center px-4">
            {/* Host */}
            {hostName && <View className="mb-2 flex-row items-center gap-2 rounded-full bg-surface-container-low px-3 py-1">
                <Text className="font-poppins-light text-xs text-text-secondary">
                    Host:{" "}
                    <Text className="font-poppins-semibold text-text-primary">
                        {hostName}
                    </Text>
                </Text>
            </View>}

            {/* Room title */}
            <Text className="mb-2 text-center font-poppins-semibold text-xl tracking-tight text-text-primary">
                {title}
            </Text>

            {/* Metadata */}
            <View className="flex-row flex-wrap items-center justify-center gap-1.5">
                <MetadataChip label={chapter} variant="primary" />

                <MetadataChip
                    label={`${questionCount} Qs · ${durationMinutes}m`}
                    variant="secondary"
                />

                <MetadataChip label={difficulty} variant="muted" />
            </View>
        </View>
    );
}

function MetadataChip({
    label,
    variant,
}: {
    label: QuizDifficulty | string | undefined;
    variant: "primary" | "secondary" | "muted";
}) {
    const textColor =
        variant === "primary"
            ? "text-primary"
            : variant === "muted"
                ? "text-text-tertiary"
                : "text-text-secondary";

    return (
        <View className="rounded-full bg-surface-container-high px-2.5 py-1">
            <Text className={`font-poppins-medium text-[8px] leading-normal ${textColor}`}>
                {label}
            </Text>
        </View>
    );
}