import { View } from "react-native";
import { DotLottie } from "@lottiefiles/dotlottie-react-native";

/* eslint-disable @typescript-eslint/no-require-imports */
const AUTH_LOTTIE = require("@/assets/loading/auth.lottie");
const QUIZ_LOTTIE = require("@/assets/loading/quiz.json");
const EXPLORE_LOTTIE = require("@/assets/loading/explore.json");
const PROFILE_LOTTIE = require("@/assets/loading/profile.json");

type LottieLoadingProps = {
    source: number;
    size?: number;
    speed?: number;
};

function LottieLoading({ source, size = 96, speed = 1 }: LottieLoadingProps) {
    return (
        <View className="items-center justify-center" style={{ width: size, height: size }}>
            <DotLottie
                source={source}
                autoplay
                loop
                speed={speed}
                useFrameInterpolation
                style={{ width: size, height: size }}
            />
        </View>
    );
}

export type LoadingState =
    | "auth"
    | "password"
    | "logout"
    | "button"
    | "user"
    | "profile"
    | "quiz"
    | "explore";

const LOADING_STATES: Record<
    LoadingState,
    { source: number; size: number; speed: number }
> = {
    auth: { source: AUTH_LOTTIE, size: 96, speed: 1 },
    password: { source: AUTH_LOTTIE, size: 34, speed: 1.15 },
    logout: { source: AUTH_LOTTIE, size: 72, speed: 0.85 },
    button: { source: PROFILE_LOTTIE, size: 34, speed: 1.25 },
    user: { source: PROFILE_LOTTIE, size: 64, speed: 1 },
    profile: { source: PROFILE_LOTTIE, size: 64, speed: 0.95 },
    quiz: { source: QUIZ_LOTTIE, size: 112, speed: 1 },
    explore: { source: EXPLORE_LOTTIE, size: 96, speed: 1 },
};

export function StateLoading({
    state,
    size,
}: {
    state: LoadingState;
    size?: number;
}) {
    const animation = LOADING_STATES[state];

    return (
        <LottieLoading
            source={animation.source}
            size={size ?? animation.size}
            speed={animation.speed}
        />
    );
}

export function AuthLoading({
    size = 96,
}: {
    size?: number;
} = {}) {
    return <StateLoading state="auth" size={size} />;
}

export function LogoutLoading() {
    return <StateLoading state="logout" />;
}

export function ButtonLoading(_props?: { color?: string }) {
    return <StateLoading state="button" />;
}

export function QuizLoading() {
    return <StateLoading state="quiz" />;
}

export function ExploreLoading({ compact = false }: { compact?: boolean }) {
    return (
        <LottieLoading
            source={EXPLORE_LOTTIE}
            size={compact ? 48 : 96}
            speed={1}
        />
    );
}

export function ProfileLoading() {
    return <StateLoading state="profile" />;
}

export function UserLoading({
    compact = false,
}: {
    compact?: boolean;
}) {
    return (
        <StateLoading
            state="user"
            size={compact ? 36 : 64}
        />
    );
}

export function PasswordLoading() {
    return <StateLoading state="password" />;
}
