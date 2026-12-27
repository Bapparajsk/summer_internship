import { View } from "react-native";
import { DotLottie } from "@lottiefiles/dotlottie-react-native";

/* eslint-disable @typescript-eslint/no-require-imports */
const AUTH_LOTTIE = require("@/assets/loading/auth.lottie");
const QUIZ_LOTTIE = require("@/assets/loading/quiz.lottie");
const EXPLORE_LOTTIE = require("@/assets/loading/explore.lottie");
const PROFILE_LOTTIE = require("@/assets/loading/profile.lottie");

type LottieLoadingProps = {
    source: number;
    size?: number;
};

function LottieLoading({ source, size = 96 }: LottieLoadingProps) {
    return (
        <View className="items-center justify-center" style={{ width: size, height: size }}>
            <DotLottie
                source={source}
                autoplay
                loop
                speed={1}
                useFrameInterpolation
                style={{ width: size, height: size }}
            />
        </View>
    );
}

export function AuthLoading({
    size = 96,
}: {
    size?: number;
} = {}) {
    return <LottieLoading source={AUTH_LOTTIE} size={size} />;
}

export function LogoutLoading() {
    return <LottieLoading source={AUTH_LOTTIE} size={72} />;
}

export function ButtonLoading(_props?: { color?: string }) {
    return <LottieLoading source={PROFILE_LOTTIE} size={34} />;
}

export function QuizLoading() {
    return <LottieLoading source={QUIZ_LOTTIE} size={112} />;
}

export function ExploreLoading({ compact = false }: { compact?: boolean }) {
    return (
        <LottieLoading
            source={EXPLORE_LOTTIE}
            size={compact ? 48 : 96}
        />
    );
}

export function ProfileLoading() {
    return <LottieLoading source={PROFILE_LOTTIE} size={64} />;
}

export function UserLoading({
    compact = false,
}: {
    compact?: boolean;
}) {
    return (
        <LottieLoading
            source={PROFILE_LOTTIE}
            size={compact ? 36 : 64}
        />
    );
}

export function PasswordLoading() {
    return <LottieLoading source={AUTH_LOTTIE} size={34} />;
}
