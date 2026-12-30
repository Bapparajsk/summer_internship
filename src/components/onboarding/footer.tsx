import { Text, View } from "react-native";
import { PressableFeedback } from "heroui-native/pressable-feedback";
import { useEffect } from "react";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";

interface OnboardingFooterProps {
    onContinue?: () => void;
}

export function OnboardingFooter({
    onContinue,
}: OnboardingFooterProps) {
    const ring = useSharedValue(0);

    useEffect(() => {
        ring.value = withRepeat(
            withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) }),
            -1,
            false,
        );
    }, [ring]);

    const ringStyle = useAnimatedStyle(() => ({
        transform: [{ scale: 0.55 + ring.value * 0.45 }],
        opacity: 0.75 - ring.value * 0.75,
    }));

    return (
        <View
            className="w-full gap-y-2.5 mb-10"
        >
            {/* Continue Button */}
            <View className="flex-row items-center justify-center">
                <View className="absolute">
                    <View className="size-[150px] items-center justify-center">
                        <Animated.View
                            className="absolute size-[72px] rounded-full border-2 border-primary"
                            style={ringStyle}
                        />
                        <View className="size-[56px] rounded-full bg-primary/10" />
                    </View>
                </View>
                <PressableFeedback
                    onPress={onContinue}
                    className="relative rounded-[20px]"
                    accessibilityLabel="Continue"
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Text className="text-center font-poppins-semibold text-base text-text-on-primary text-white">
                        →
                    </Text>
                </PressableFeedback>
            </View>
        </View>
    );
}