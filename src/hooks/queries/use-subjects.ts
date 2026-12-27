import { useAuth } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { subjectService } from "@/services/subject.service";
import { queryKeys } from "./query-keys";

export function useSubjects() {
    const { getToken, isLoaded, isSignedIn } = useAuth();

    return useQuery({
        queryKey: queryKeys.subjects.all,
        queryFn: async () => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            return subjectService.getSubjects(token);
        },
        enabled: isLoaded && !!isSignedIn,
        staleTime: 5 * 60 * 1000,
    });
}