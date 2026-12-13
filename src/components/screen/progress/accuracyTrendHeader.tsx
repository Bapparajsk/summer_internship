import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatChange } from "./accuracyTrend.utils";

const PRIMARY = "#5CC6E2";

type AccuracyTrendHeaderProps = {
  currentAccuracy: number;
  change: number;
  periodLabel: string;
};

export function AccuracyTrendHeader({
  currentAccuracy,
  change,
  periodLabel,
}: AccuracyTrendHeaderProps) {
  const changeColor = change >= 0 ? PRIMARY : "#F87171";

  return (
    <View className="mb-3 flex-row items-start justify-between">
      <View className="flex-1">
        <Text className="font-poppins-medium text-[10px] uppercase tracking-[1.4px] text-text-tertiary">
          7-Day Performance
        </Text>

        <Text className="mt-0.5 font-poppins-semibold text-base text-text-primary">
          Accuracy trend
        </Text>
      </View>

      <View className="items-end">
        <View className="flex-row items-center gap-1.5">
          <Text className="font-poppins-semibold text-xl text-primary">
            {Math.round(currentAccuracy)}%
          </Text>

          <View
            className="flex-row items-center rounded-full px-1.5 py-0.5"
            style={{
              backgroundColor: change >= 0 ? "rgba(92,198,226,0.12)" : "rgba(248,113,113,0.10)",
            }}
          >
            <Ionicons
              size={11}
              color={changeColor}
              strokeWidth={2.5}
              name={change >= 0 ? "trending-up-outline" : "trending-down-outline"}
            />

            <Text
              className="ml-0.5 font-poppins-semibold text-[10px]"
              style={{ color: changeColor }}
            >
              {formatChange(change)}
            </Text>
          </View>
        </View>

        <Text className="mt-0.5 font-poppins-medium text-[9px] text-text-tertiary">
          {periodLabel}
        </Text>
      </View>
    </View>
  );
}
