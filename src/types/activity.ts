export type WeeklyQuizActivityDay = {
    date: string;
    count: number;
};

export type WeeklyQuizActivityResponse = {
    weeklyActivity: WeeklyQuizActivityDay[];
};