import { AccuracyPoint, ChartPoint, ProgressColors, ProgressLevel } from "./accuracyTrend.types";
import type { WeeklyQuizActivityDay } from "@/types/activity";

export const DEFAULT_DATA: AccuracyPoint[] = [
  { label: "Day 1", value: 2 },
  { label: "Day 2", value: 1 },
  { label: "Day 3", value: 20 },
  { label: "Day 4", value: 3 },
  { label: "Day 5", value: 9 },
  { label: "Day 6", value: 2 },
  { label: "Day 7", value: 50 },
];

export const PROGRESS_COLORS: Record<ProgressLevel, ProgressColors> = {
  low: {
    line: "#F87171",
    area: "rgba(248, 113, 113, 0.18)",
    marker: "#F87171",
  },
  medium: {
    line: "rgba(92, 198, 226, 0.65)",
    area: "rgba(92, 198, 226, 0.18)",
    marker: "rgba(92, 198, 226, 0.85)",
  },
  high: {
    line: "#7BE2FF",
    area: "rgba(92, 198, 226, 0.54)",
    marker: "#7BE2FF",
  },
};

export function sanitizeData(data: AccuracyPoint[]) {
  return data
    .map((item) => ({
      ...item,
      value: Number(item.value),
    }))
    .filter((item) => Number.isFinite(item.value) && item.label.trim().length > 0);
}

export function mapWeeklyActivityToChartData(data: WeeklyQuizActivityDay[]): AccuracyPoint[] {
  return data.map(({ date, count }) => ({
    label: formatActivityDate(date),
    value: count,
  })).reverse();
}

function formatActivityDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return date;
  }

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
  });
}

export function getProgressLevel(currentAccuracy: number, prevAccuracy: number): ProgressLevel {
  if (currentAccuracy > prevAccuracy) return "high";
  if (currentAccuracy < prevAccuracy) return "low";
  return "medium";
}

export function getChange(data: AccuracyPoint[]) {
  if (data.length < 2) return 0;

  return data[data.length - 1].value - data[0].value;
}

export function formatChange(change: number) {
  if (change > 0) return `+${change}%`;
  if (change < 0) return `${change}%`;
  return "0%";
}

function getChartRange(values: number[]) {
  if (!values.length) {
    return { min: 0, max: 100 };
  }

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);

  if (minValue === maxValue) {
    const padding = Math.max(5, Math.abs(minValue) * 0.1);

    return {
      min: minValue - padding,
      max: maxValue + padding,
    };
  }

  const range = maxValue - minValue;
  const padding = Math.max(5, range * 0.18);

  return {
    min: Math.max(0, minValue - padding),
    max: Math.min(100, maxValue + padding),
  };
}

export function createChartPoints(data: AccuracyPoint[], width: number, height: number) {
  if (!data.length) return [];

  const values = data.map((item) => item.value);
  const { min, max } = getChartRange(values);
  const range = max - min || 1;

  if (data.length === 1) {
    return [
      {
        x: width / 2,
        y: height - ((data[0].value - min) / range) * height,
      },
    ];
  }

  return data.map((item, index) => {
    const x = (index / (data.length - 1)) * width;
    const normalized = (item.value - min) / range;
    const y = height - normalized * height;

    return {
      x,
      y: Math.max(0, Math.min(height, y)),
    };
  });
}

export function createSmoothPath(points: ChartPoint[]) {
  if (!points.length) return "";

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let i = 0; i < points.length - 1; i++) {
    const current = points[i];
    const next = points[i + 1];
    const controlX = current.x + (next.x - current.x) * 0.5;

    path += `
      C
      ${controlX} ${current.y},
      ${controlX} ${next.y},
      ${next.x} ${next.y}
    `;
  }

  return path;
}

export function createAreaPath(linePath: string, points: ChartPoint[], height: number) {
  if (!points.length || !linePath) return "";

  if (points.length === 1) {
    return `
      M ${points[0].x} ${points[0].y}
      L ${points[0].x} ${height}
      L ${points[0].x} ${height}
      Z
    `;
  }

  return `
    ${linePath}
    L ${points[points.length - 1].x} ${height}
    L ${points[0].x} ${height}
    Z
  `;
}
