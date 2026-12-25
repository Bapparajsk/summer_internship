import { useAuth } from "@clerk/expo";
import { useInfiniteQuery } from "@tanstack/react-query";

import { userService } from "@/services/user.service";
import { queryKeys } from "./query-keys";

const PAGE_SIZE = 20;

export function useQuizHistory() {
    const { getToken, isLoaded, isSignedIn } = useAuth();

    return useInfiniteQuery({
        queryKey: queryKeys.user.quizHistory(),

        initialPageParam: undefined as string | undefined,

        queryFn: async ({ pageParam }) => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            return userService.getQuizHistory(token, {
                limit: PAGE_SIZE,
                cursor: pageParam,
            });
        },

        getNextPageParam: (lastPage) => {
            if (!lastPage.pagination.hasNext) return undefined;
            return lastPage.pagination.nextCursor ?? undefined;
        },

        enabled: isLoaded && !!isSignedIn,
        staleTime: 5 * 60 * 1000,
    });
}
