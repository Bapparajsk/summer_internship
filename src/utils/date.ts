export const formatDateKey = (date: Date = new Date()): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export const formatMonthYear = (date: Date = new Date()): string => {
    return date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });
};

export const getDays = (date: Date = new Date()): (number | null)[] => {
    const year = date.getFullYear();
    const month = date.getMonth();

    const first = new Date(year, month, 1);
    const total = new Date(year, month + 1, 0).getDate();

    // Monday = 0, Sunday = 6
    const offset = (first.getDay() + 6) % 7;

    return [
        ...Array<null>(offset).fill(null),
        ...Array.from({ length: total }, (_, i) => i + 1),
    ];
};

export const getTimezone = (): string => {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
};