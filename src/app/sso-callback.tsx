import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";

import { AuthLoading } from "@/components/ui/loading";

export default function SSOCallbackScreen() {
    const { isLoaded, isSignedIn } = useAuth();

    if (!isLoaded) {
        return <AuthLoading />;
    }

    if (isSignedIn) {
        return <Redirect href="/(tab)" />;
    }

    return <Redirect href="/(auth)/sign-in" />;
}
