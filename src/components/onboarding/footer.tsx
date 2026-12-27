import { Text, View } from "react-native";
import { PressableFeedback } from "heroui-native/pressable-feedback";
import { DotLottie } from "@lottiefiles/dotlottie-react-native";

/* eslint-disable @typescript-eslint/no-require-imports */
const EXPLORE_LOTTIE = require("@/assets/loading/explore.lottie");

interface OnboardingFooterProps {
    onContinue?: () => void;
}

export function OnboardingFooter({
    onContinue,
}: OnboardingFooterProps) {
    return (
        <View
            className="w-full gap-y-2.5 mb-10"
        >
            {/* Continue Button */}
            <View className="flex-row items-center justify-center">
                <View className="absolute">
                    <DotLottie
                        source={EXPLORE_LOTTIE}
                        autoplay
                        loop
                        style={{ width: 150, height: 150 }}
                    />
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