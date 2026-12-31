import { useAuth } from "@clerk/expo";
import { Stack, Redirect } from "expo-router";
import type { JSX } from "react";
import { View } from "react-native";
import { AuthLoading } from "@/components/ui/loading";



export default function RootLayout(): JSX.Element {

    const { isLoaded, isSignedIn } = useAuth();
    
    if (!isLoaded) {
        return (
            <View className="flex-1 items-center justify-center">
                <AuthLoading />
            </View>
        )
    }

    if (isSignedIn) {
        return <Redirect href="/(tab)" />
    }

    return (
        <Stack screenOptions={{ headerShown: false, animation: "fade_from_bottom" }} >
            <Stack.Screen name="sign-in" />
            <Stack.Screen name="sign-up" />
        </Stack>
    );
}