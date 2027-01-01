import { Pressable, Text, View } from "react-native";
import { Card } from "heroui-native/card";
import { Skeleton } from "heroui-native/skeleton";
import { useUser as useClerkUser } from "@clerk/expo";
import { SectionHeader } from "../../header/sectionHeader";
import { Octicons } from "../../lib/icon";
import { useTopUsers } from "@/hooks/queries/use-top-users";
import { getEmoji, PROFILE_EMOJIS, type ProfileEmojiName } from "@/components/screen/profile/emoji";

export const WeeklyLeaderboard = () => {
    const { data: users, isLoading, isError, refetch } = useTopUsers();
    const { user: clerkUser } = useClerkUser();
    const currentUserId = clerkUser?.id?.trim();

    const getAvatar = (avatar: string): ProfileEmojiName =>
        avatar in PROFILE_EMOJIS
            ? avatar as ProfileEmojiName
            : "bear";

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
            <Card className="rounded-[30px] border border-border bg-white/4 p-0">
                <Card.Body className="h-auto gap-2.5 p-2.5">
                    {isLoading ? (
                        <View className="gap-2.5">
                            {[0, 1, 2].map((rank) => (
                                <View
                                    key={rank}
                                    className="h-14 flex-row items-center gap-3 rounded-2xl border border-border px-3"
                                >
                                    <Skeleton className="size-6 rounded-full" />
                                    <Skeleton className="size-9 rounded-2xl" />
                                    <Skeleton className="h-4 flex-1 rounded-full" />
                                    <Skeleton className="h-4 w-12 rounded-full" />
                                </View>
                            ))}
                        </View>
                    ) : isError && !users ? (
                        <View className="min-h-36 items-center justify-center gap-2">
                            <Text className="font-poppins-medium text-xs text-text-tertiary">
                                Unable to load leaderboard
                            </Text>
                            <Pressable onPress={() => refetch()}>
                                <Text className="font-poppins-semibold text-xs text-primary">
                                    Try again
                                </Text>
                            </Pressable>
                        </View>
                    ) : users && users.length > 0 ? (
                        <View className="gap-2">
                            {users.map((user, index) => {
                                const avatarName = getAvatar(user.avatar);
                                const { emoji, background } = getEmoji(avatarName);
                                const isCurrentUser = Boolean(currentUserId) && user.clerk_user_id === currentUserId;

                                return (
                                    <View
                                        key={`${user.name}-${index}`}
                                        className={`h-14 flex-row items-center rounded-[20px] border px-3 ${
                                            isCurrentUser
                                                ? "border-primary/50 bg-primary-soft"
                                                : "border-border bg-surface-container-low"
                                        }`}
                                    >
                                        <Text
                                            className={`w-7 text-center font-poppins-semibold text-xs ${
                                                index === 0
                                                    ? "text-warning"
                                                    : "text-text-tertiary"
                                            }`}
                                        >
                                            {String(index + 1).padStart(2, "0")}
                                        </Text>

                                        <View
                                            className="size-9 items-center justify-center rounded-2xl"
                                            style={{ backgroundColor: background }}
                                        >
                                            <Text className="text-base">{emoji}</Text>
                                        </View>

                                        <View className="ml-2.5 min-w-0 flex-1 flex-row justify-center">
                                            {isCurrentUser && (
                                                <View className="rounded-full bg-primary px-2 py-0.5 absolute -top-3 left-0">
                                                    <Text className="font-poppins-semibold text-[8px] leading-3 text-white">
                                                        YOU
                                                    </Text>
                                                </View>
                                            )}
                                            <Text
                                                numberOfLines={1}
                                                className="min-w-0 flex-1 font-poppins-semibold text-sm text-text-primary"
                                            >
                                                {user.name}
                                            </Text>
                                        </View>

                                        <Text className="font-poppins-semibold text-xs text-primary">
                                            {user.currentXP} XP
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                    ) : (
                        <View className="min-h-36 items-center justify-center gap-2">
                            <View className="size-12 items-center justify-center rounded-full border border-primary-border bg-primary-soft">
                                <Octicons name="trophy" size={22} color="#5CC6E2" />
                            </View>
                            <Text className="font-poppins-medium text-xs text-text-tertiary">
                                No rankings yet
                            </Text>
                        </View>
                    )}
                </Card.Body>
            </Card>
        </View>
    );
}