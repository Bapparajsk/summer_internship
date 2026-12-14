import { useAuth } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { subjectProgressService } from "@/services/subject-progress.service";
import { queryKeys } from "./query-keys";

export const useSubjectProgress = () => {
    const { getToken, isLoaded, isSignedIn } = useAuth();

    return useQuery({
        queryKey: queryKeys.subjectProgress.all,

        queryFn: async () => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            return subjectProgressService.getSubjectProgress(token);
        },

        enabled: isLoaded && !!isSignedIn,
        staleTime: 5 * 60 * 1000,
    });
};
