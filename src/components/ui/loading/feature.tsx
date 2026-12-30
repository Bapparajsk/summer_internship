import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
} from "react-native-reanimated";

export type LoadingState =
    | "auth"
    | "password"
    | "logout"
    | "button"
    | "user"
    | "profile"
    | "quiz"
    | "explore"
    | "gaming";

function PulseLoader({ size, color = "#5CC6E2" }: { size: number; color?: string }) {
    const pulse = useSharedValue(0);

    useEffect(() => {
        pulse.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
                withTiming(0, { duration: 700, easing: Easing.inOut(Easing.ease) }),
            ),
            -1,
            false,
        );
    }, [pulse]);

    const style = useAnimatedStyle(() => ({
        transform: [{ scale: 0.82 + pulse.value * 0.18 }],
        opacity: 0.55 + pulse.value * 0.45,
    }));

    return (
        <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
            <Animated.View
                style={[
                    {
                        width: size * 0.62,
                        height: size * 0.62,
                        borderRadius: size,
                        borderWidth: 3,
                        borderColor: color,
                        backgroundColor: `${color}18`,
                    },
                    style,
                ]}
            />
        </View>
    );
}

function DotLoader({ size, color = "#5CC6E2", dots = 3 }: { size: number; color?: string; dots?: number }) {
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
                withTiming(0, { duration: 900, easing: Easing.inOut(Easing.ease) }),
            ),
            -1,
            false,
        );
    }, [progress]);

    return (
        <View style={{ width: size, height: size, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 }}>
            {Array.from({ length: dots }).map((_, index) => (
                <Dot key={index} progress={progress} index={index} color={color} />
            ))}
        </View>
    );
}

function Dot({ progress, index, color }: { progress: ReturnType<typeof useSharedValue<number>>; index: number; color: string }) {
    const style = useAnimatedStyle(() => ({
        transform: [
            {
                translateY: -4 * Math.max(0, Math.sin(progress.value * Math.PI - index * 0.8)),
            },
        ],
        opacity: 0.45 + Math.max(0, Math.sin(progress.value * Math.PI - index * 0.8)) * 0.55,
    }));

    return (
        <Animated.View
            style={[
                {
                    width: 7,
                    height: 7,
                    borderRadius: 7,
                    backgroundColor: color,
                },
                style,
            ]}
        />
    );
}

function GamingLoader({ size }: { size: number }) {
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) }),
                withDelay(180, withTiming(0, { duration: 350 })),
            ),
            -1,
            false,
        );
    }, [progress]);

    const fillStyle = useAnimatedStyle(() => ({
        width: `${12 + progress.value * 88}%`,
    }));

    return (
        <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
            <View style={{ width: size * 0.82, height: 8, borderRadius: 8, backgroundColor: "#262A31", padding: 2 }}>
                <Animated.View style={[{ height: 4, borderRadius: 4, backgroundColor: "#FBBF24" }, fillStyle]} />
            </View>
        </View>
    );
}

export function StateLoading({ state, size }: { state: LoadingState; size?: number }) {
    switch (state) {
        case "quiz":
            return <DotLoader size={size ?? 112} color="#FBBF24" dots={4} />;
        case "gaming":
        case "button":
            return <GamingLoader size={size ?? 48} />;
        case "explore":
            return <PulseLoader size={size ?? 96} color="#22D3EE" />;
        case "auth":
        case "password":
        case "logout":
            return <DotLoader size={size ?? 96} color="#5CC6E2" dots={3} />;
        case "profile":
        case "user":
        default:
            return <PulseLoader size={size ?? 64} color="#A78BFA" />;
    }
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
    return <StateLoading state="gaming" />;
}

export function QuizLoading() {
    return <StateLoading state="quiz" />;
}

export function ExploreLoading({ compact = false }: { compact?: boolean }) {
    return <StateLoading state="explore" size={compact ? 48 : 96} />;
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
