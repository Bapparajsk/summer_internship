import { useState } from "react";
import { View, Platform } from "react-native";
import { useSSO } from "@clerk/expo";
import { useRouter } from "expo-router";
import { useToast } from "heroui-native/toast";
import * as AuthSession from "expo-auth-session";

import { getAuthError } from "@/utils/auth/clerk-error";

import { Button } from "../ui/button/button";
import { ToastContainer, type ToastProps } from "../ui/toastContainer";
import { getTimezone } from "@/utils/date";

type SocialProvider = "google" | "facebook" | "apple";

const providerConfig: Record<
    SocialProvider,
    {
        strategy: "oauth_google" | "oauth_facebook" | "oauth_apple";
        icon: "logo-google" | "logo-facebook" | "logo-apple";
        label: string;
    }
> = {
    google: {
        strategy: "oauth_google",
        icon: "logo-google",
        label: "Continue with Google",
    },
    facebook: {
        strategy: "oauth_facebook",
        icon: "logo-facebook",
        label: "Continue with Facebook",
    },
    apple: {
        strategy: "oauth_apple",
        icon: "logo-apple",
        label: "Continue with Apple",
    },
};

const visibleProviders: SocialProvider[] =
    Platform.OS === "ios" ? ["google", "facebook", "apple"] : ["google", "facebook"];

const redirectUrl = AuthSession.makeRedirectUri({
    scheme: "heroui-native-app",
    path: "sso-callback",
});

export const SocialLogin = () => {
    const { startSSOFlow } = useSSO();
    const router = useRouter();
    const { toast } = useToast();

    const [loadingProvider, setLoadingProvider] =
        useState<SocialProvider | null>(null);

    const showToast = (props: ToastProps) => {
        toast.show({
            component(toastProps) {
                return (
                    <ToastContainer
                        {...props}
                        {...toastProps}
                        isError={props.variant === "danger"}
                    />
                );
            },
        });
    };

    const handleSocialLogin = async ( provider: SocialProvider ) => {
        if (loadingProvider) return;

        setLoadingProvider(provider);

        const { strategy } = providerConfig[provider];
        let flowResult: Awaited<ReturnType<typeof startSSOFlow>>;

        try {
            const timezone = getTimezone();

            flowResult = await startSSOFlow({ strategy, unsafeMetadata: { timezone }, redirectUrl });
        } catch (error) {
            const authError = getAuthError(error);

            showToast({
                icon: "alert",
                label: authError.label,
                description: authError.message,
                variant: "danger",
            });
            setLoadingProvider(null);
            return;
        }

        const {
            createdSessionId,
            setActive,
            authSessionResult,
        } = flowResult;
        const authSessionType =
            authSessionResult ? authSessionResult.type : null;

        if (
            authSessionType === "cancel" ||
            authSessionType === "dismiss"
        ) {
            setLoadingProvider(null);
            return;
        }

        if (createdSessionId && setActive) {
            await setActive({ session: createdSessionId });
            router.replace("/(tab)");
            setLoadingProvider(null);
            return;
        }

        showToast({
            icon: "alert",
            label: "Sign In Incomplete",
            description:
                "Additional verification is required to complete sign in.",
            variant: "warning",
        });
        setLoadingProvider(null);
    };

    return (
        <View className="flex-row items-center justify-center gap-4">
            {visibleProviders.map((provider) => {
                const config = providerConfig[provider];
                const isLoading = loadingProvider === provider;

                    return (
                        <Button
                            key={provider}
                            variant="outline"
                            leftIcon={config.icon}
                            theme="light"
                            style={{ width: 70 }}
                            isLoading={isLoading}
                            disabled={loadingProvider !== null}
                            accessibilityLabel={config.label}
                            onPress={() => {
                                void handleSocialLogin(provider);
                            }}
                        />
                    );
                },
            )}
        </View>
    );
};