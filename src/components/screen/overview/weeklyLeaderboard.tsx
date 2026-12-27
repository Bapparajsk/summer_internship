import { Text, View } from "react-native";
import { Card } from "heroui-native/card";
import { SectionHeader } from "../../header/sectionHeader";
import { Octicons } from "../../lib/icon";

export const WeeklyLeaderboard = () => {
    return (
        <View className="gap-3">
            {/* Header */}
            <SectionHeader
                title={"Weekly leaderboard"}
                startEndIcon={
                    <Octicons name="trophy" size={17} color="#8FA5B8" />
                }
                showRightText={false}
            />

            {/* Card */}
            <Card className="rounded-[30px] border border-border bg-white/4">
                <Card.Body className="min-h-36 items-center justify-center gap-2.5">
                    <View className="size-12 items-center justify-center rounded-full border border-primary-border bg-primary-soft">
                        <Octicons name="trophy" size={22} color="#5CC6E2" />
                    </View>

                    <Text className="font-poppins-semibold text-sm text-text-primary">
                        Leaderboard rankings
                    </Text>

                    <View className="rounded-full border border-border bg-surface-container-lowest/80 px-3 py-1">
                        <Text className="font-poppins-semibold text-[10px] uppercase tracking-wider text-primary">
                            Coming soon
                        </Text>
                    </View>

                    <Text className="px-6 text-center font-poppins-medium text-[10px] leading-4 text-text-tertiary">
                        Compete with other learners and climb the ranks.
                    </Text>
                </Card.Body>
            </Card>
        </View>
    );
}