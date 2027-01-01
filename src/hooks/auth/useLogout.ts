
import { useCallback } from "react";
import { useClerk } from "@clerk/expo";
import { queryClient } from "@/lib/query-client";

export function useLogout() {
    const { signOut } = useClerk();

    const logout = useCallback(async () => {
        try {
            await queryClient.cancelQueries();
            queryClient.clear();
            await signOut();
            return true;
        } catch (error) {
            console.error("[Logout Error]:", error);
            throw error;
        }
    }, [signOut]);

    return { logout };
}
