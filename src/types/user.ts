import { ProfileEmojiName } from "@/components/screen/profile/emoji";
import { IconName } from "@/components/lib/icon";

export type AcademicInformation = {
    id: string;
    user_id: string;

    degree: string;
    department: string;
    current_semester: number;
    engineering_roll: string | null;
};

export type UserAchievementStats = {
    id: string;
    user_id: string;

    streak: number;
    longestStreak: number;
    rank: string | null;
    achievements: number;

    createdAt: string;
    updatedAt: string;
};

export type AchievementStatsResponse =
    | UserAchievementStats
    | {
        data?: UserAchievementStats;
        achievement_stats?: UserAchievementStats;
        achievementStats?: UserAchievementStats;
    };

export type CollegeInformation = {
    id: string;
    user_id: string;

    college_name: string;
    principal_name: string | null;
    location: string | null;
    logo_url: string | null;
    website: string | null;
};

export type QuizExplorer = {
    id: string;
    user_id: string;

    level: number;
    solved: number;
    accuracy: number;
    currentXP: number;
    nextLevelXP: number;

    createdAt: string;
    updatedAt: string;
};


export type Status = "Excellent" | "Good" | "Average" | "Poor" | "Failing";

export type StatusConfig = {
    bg: string;
    border: string;
    text: string;
    icon: IconName
}

export type User = {
    id: string;
    avatar: ProfileEmojiName;
    clerk_user_id: string;
    status: Status;
    description: string | null;

    createdAt: string;
    updatedAt: string;

    academic_information: AcademicInformation | null;
    college_information: CollegeInformation | null;
    quiz_explorer: QuizExplorer | null;
};

export type UserQueryState = {
    user: User | undefined;
    isLoading: boolean;
    isError: boolean;
};

export type UpdateUserInput = Partial<Pick<User, "avatar" | "description">> & {
    academic_information?: Partial<Omit<AcademicInformation, "id" | "user_id">>
    college_information?: Partial<Omit<CollegeInformation, "id" | "user_id">>
}

export type UpdateUserResponse = {
    updated: boolean
}

export type TopUser = {
    clerk_user_id: string;
    name: string;
    avatar: ProfileEmojiName | string;
    currentXP: number;
};

export type TopUsersResponse = {
    users: TopUser[];
};