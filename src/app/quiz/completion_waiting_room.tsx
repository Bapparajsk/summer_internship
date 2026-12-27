import { ScreenWrapper } from "@/components/screen";
import {
    CompletionHero,
    CompletionAtmosphere,
    PerformanceCard,
    ParticipantUser,
    type Participant,
} from "@/components/screen/quiz/completionWaitingRoom";
import { WaitingExperience } from "@/components/screen/quiz/completionWaitingRoom/waitingExperience";
import { RoomInfoHeader } from "@/components/screen/quiz/waitingRoom";
import type { FinishQuizResponse } from "@/types/quiz-game";
import type { QuizDifficulty } from "@/types/quiz";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";

type CompletionDetails = {
    title: string;
    chapter: string;
    questionCount: number;
    totalQuestions: number;
    notAttempted: number;
    durationMinutes: number;
    difficulty: QuizDifficulty;
    elapsedDurationSeconds?: number;
};

type LocalSearchParams = {
    gameResult?: string;
    gameDetails?: string;
    isRoom?: "true" | "false";
};

const participants: Participant[] = [
    {
        id: "1",
        name: "Bapparaj",
        avatar: "bear",
        status: "submitted",
        duration: "04:32",
        isCurrentUser: true,
    },
    {
        id: "2",
        name: "Arjun Das",
        avatar: "cool",
        status: "submitted",
        duration: "04:55",
    },
    {
        id: "3",
        name: "Rahul Sen",
        avatar: "frog",
        status: "active",
        currentQuestion: 18,
        totalQuestions: 20,
    },
    {
        id: "4",
        name: "Anik Roy",
        avatar: "ghost",
        status: "submitted",
        duration: "05:10",
    },
    {
        id: "5",
        name: "Sayan Paul",
        avatar: "shy",
        status: "active",
        currentQuestion: 16,
        totalQuestions: 20,
    },
    {
        id: "6",
        name: "Riya Ghosh",
        avatar: "sparkle",
        status: "waiting",
    },
];

function parseJson(value?: string): unknown {
    if (!value) return undefined;

    try {
        return JSON.parse(value) as unknown;
    } catch {
        return undefined;
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isCompletionDetails(value: unknown): value is CompletionDetails {
    if (!isRecord(value)) return false;

    return (
        typeof value.title === "string" &&
        typeof value.chapter === "string" &&
        typeof value.questionCount === "number" &&
        Number.isFinite(value.questionCount) &&
        typeof value.durationMinutes === "number" &&
        Number.isFinite(value.durationMinutes) &&
        Number.isFinite(value.totalQuestions) &&
        Number.isFinite(value.notAttempted) &&
        (value.difficulty === "EASY" || value.difficulty === "MEDIUM" || value.difficulty === "HARD" || value.difficulty === "EXPERT") &&
        (value.elapsedDurationSeconds === undefined || (typeof value.elapsedDurationSeconds === "number" && Number.isFinite(value.elapsedDurationSeconds)))
    );
}

function isFinishQuizResponse(value: unknown): value is FinishQuizResponse {
    if (!isRecord(value)) return false;

    return (
        typeof value.attemptId === "string" &&
        (value.status === "COMPLETED" ||
            value.status === "IN_PROGRESS" ||
            value.status === "ABANDONED") &&
        typeof value.score === "number" &&
        Number.isFinite(value.score) &&
        typeof value.correct === "number" &&
        Number.isFinite(value.correct) &&
        typeof value.incorrect === "number" &&
        Number.isFinite(value.incorrect) &&
        typeof value.accuracy === "number" &&
        Number.isFinite(value.accuracy) &&
        typeof value.answered === "number" &&
        Number.isFinite(value.answered) &&
        typeof value.totalQuestions === "number" &&
        Number.isFinite(value.totalQuestions) &&
        typeof value.notAttempted === "number" &&
        Number.isFinite(value.notAttempted)
    );
}

function formatDuration(seconds?: number): string {
    if (seconds === undefined) return "--:--";

    const totalSeconds = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function CompletionWaitingRoomScreen() {
    const { gameDetails, gameResult, isRoom } = useLocalSearchParams<LocalSearchParams>();
    const router = useRouter();
    const details = parseJson(gameDetails);
    const result = parseJson(gameResult);

    if (
        !isCompletionDetails(details) ||
        !isFinishQuizResponse(result) ||
        (isRoom !== "true" && isRoom !== "false")
    ) {
        return (
            <ScreenWrapper path="quiz/waiting-room" showFooter={false} paddingTop={10}>
                <View className="items-center px-4">
                    <Text className="mb-2 text-center font-poppins-semibold text-xl tracking-tight text-text-primary">
                        Unable to load quiz results
                    </Text>
                    <Text className="text-center font-poppins-medium text-sm text-text-secondary">
                        The completion details are missing or invalid.
                    </Text>
                </View>
            </ScreenWrapper>
        );
    }

    const isRoomGame = isRoom === "true";
    const accuracy = Math.max(0, Math.min(result.accuracy, 100));

    return (
        <ScreenWrapper path="quiz/waiting-room" showFooter={false} paddingTop={10} showBottomGradient={false}>
            <RoomInfoHeader {...details} />
            <View className="relative overflow-hidden rounded-[38px] border border-border bg-surface-container-low">
                <CompletionAtmosphere />
                <View className="z-10 items-center">
                    <CompletionHero
                        percentage={accuracy}
                        title={isRoomGame ? "Your answers are in!" : "Quiz complete!"}
                        description={
                            isRoomGame
                                ? "Your results are provisional until everyone finishes."
                                : `You answered ${result.answered} of ${details.questionCount} questions.`
                        }
                    />
                </View>
            </View>
            <PerformanceCard
                score={result.score}
                totalQuestions={details.totalQuestions}
                notAttempted={details.notAttempted}
                correct={result.correct}
                incorrect={result.incorrect}
                duration={formatDuration(details.elapsedDurationSeconds)}
                accuracy={accuracy}
                isProvisional={isRoomGame}
            />

            {!isRoomGame && (
                // a button for goto explore page
                <Button
                    title="Go to Explore"
                    onPress={() => router.push("/explore")}
                />
            )}
            {isRoomGame && (
                <>
                    <ParticipantUser
                        participants={participants}
                        onViewLeaderboard={() => router.push("/quiz/final_leaderboard")}
                    />
                    <WaitingExperience />
                </>
            )}
        </ScreenWrapper>
    );
}
