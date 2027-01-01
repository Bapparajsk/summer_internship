import { useAuth } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { userService } from "@/services/user.service";
import { queryKeys } from "./query-keys";

export const useTopUsers = () => {
    const { getToken, isLoaded, isSignedIn } = useAuth();

    return useQuery({
        queryKey: queryKeys.user.topUsers(),

        queryFn: async () => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            return userService.getTopUsers(token);
        },

        select: (response) => response.users.slice(0, 3),
        enabled: isLoaded && !!isSignedIn,
        staleTime: 5 * 60 * 1000,
    });
};
