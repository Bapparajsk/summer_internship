import { PropsWithChildren, useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import { useAuth } from "@clerk/expo";

import {
    QueryClientProvider,
    focusManager,
    onlineManager,
} from "@tanstack/react-query";

import NetInfo from "@react-native-community/netinfo";

import { queryClient } from "@/lib/query-client";

function QueryLifecycle() {
    useEffect(() => {
        if (Platform.OS !== "web") {
            const subscription = AppState.addEventListener(
                "change",
                (state) => {
                    focusManager.setFocused(state === "active");
                }
            );

            return () => subscription.remove();
        }
    }, []);

    return null;
}

function AuthQueryLifecycle() {
    const { isLoaded, userId } = useAuth();
    const previousUserId = useRef<string | null | undefined>(undefined);

    useEffect(() => {
        if (!isLoaded) return;

        if (
            previousUserId.current !== undefined &&
            previousUserId.current !== userId
        ) {
            void queryClient.cancelQueries();
            queryClient.clear();
        }

        previousUserId.current = userId ?? null;
    }, [isLoaded, userId]);

    return null;
}

export function QueryProvider({
    children,
}: PropsWithChildren) {
    useEffect(() => {
        onlineManager.setEventListener((setOnline) => {
            return NetInfo.addEventListener((state) => {
                setOnline(
                    !!state.isConnected &&
                    state.isInternetReachable !== false
                );
            });
        });
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <QueryLifecycle />
            <AuthQueryLifecycle />
            {children}
        </QueryClientProvider>
    );
}