import { AnimatedHeader } from "@/components/header";
import { BottomTabBar } from "@/components/navigation/bottomTabBar";
import { setActiveTab , TabName} from "@/store/scroll-store";
import { UserLoading } from "@/components/ui/loading";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/queries/use-user";
import { useAuth } from "@clerk/expo";
import { Redirect, Tabs } from "expo-router";
import { Text, View } from "react-native";

const activeTabsNames: TabName[] = ["index", "explore", "progress", "profile"];

export default function TabsLayout() {

    const { isLoaded: isAuthLoaded, isSignedIn } = useAuth();
    const {
        data: user,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useUser();

    if (isAuthLoaded && !isSignedIn) {
        return <Redirect href="/(auth)/sign-in" />;
    }

    if (!isAuthLoaded || isLoading || (!user && isFetching)) {
        return (
            <View className="flex-1 items-center justify-center bg-background px-8">
                <UserLoading />
                <Text className="mt-5 font-poppins-semibold text-base text-text-primary">
                    Loading your account
                </Text>
                <Text className="mt-1 text-center font-poppins-medium text-xs text-text-tertiary">
                    Preparing your dashboard...
                </Text>
            </View>
        );
    }

    if (isError && !user) {
        return (
            <View className="flex-1 items-center justify-center bg-background px-8">
                <Text className="text-center font-poppins-semibold text-base text-text-primary">
                    Unable to load your account
                </Text>
                <Text className="mt-2 text-center font-poppins-medium text-xs text-danger">
                    {error instanceof Error ? error.message : "Please check your connection and try again."}
                </Text>
                <Button
                    title="Retry"
                    onPress={() => void refetch()}
                    fullWidth
                    style={{ marginTop: 20 }}
                />
            </View>
        );
    }

    return (
        <Tabs
            tabBar={(props) => <BottomTabBar {...props} />}
            screenOptions={{
                animation: "shift",

                header: () => (
                    <AnimatedHeader />
                ),
            }}
            screenListeners={{
                state: (event) => {
                    const routes = event.data.state.routes;
                    const index = event.data.state.index;

                    const routeName = routes[index]?.name as TabName;

                    if (activeTabsNames.includes(routeName)) {
                        setActiveTab(routeName);
                    }
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Overview",
                }}
            />

            <Tabs.Screen
                name="explore"
                options={{
                    title: "Explore",
                }}
            />

            <Tabs.Screen
                name="progress"
                options={{
                    title: "Progress",
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                }}
            />
        </Tabs>
    );
}