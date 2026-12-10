import { useAuth } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { activityService } from "@/services/activity.service";
import { queryKeys } from "./query-keys";

export const useWeeklyActivity = () => {
    const { getToken, isLoaded, isSignedIn } = useAuth();

    return useQuery({
        queryKey: queryKeys.activityKeys.weekly(),

        queryFn: async () => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            return activityService.getWeeklyActivity(token);
        },

        select: (response) => response.weeklyActivity,

        enabled: isLoaded && !!isSignedIn,
        staleTime: 5 * 60 * 1000,
    });
};