import { Pressable, Text, View } from "react-native";

type AccuracyTrendEmptyProps = {
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
};

export function AccuracyTrendEmpty({
  isLoading = false,
  isError = false,
  onRetry,
}: AccuracyTrendEmptyProps) {
  const message = isLoading
    ? "Loading accuracy trend..."
    : isError
      ? "Unable to load accuracy trend"
      : "No accuracy data available";

  return (
    <View className="rounded-[34px] border border-border bg-white/4 p-4">
      <Text className="font-poppins-medium text-[10px] uppercase tracking-[1.4px] text-text-tertiary">
        7-Day Performance
      </Text>

      <Text className="mt-0.5 font-poppins-semibold text-base text-text-primary">
        Accuracy trend
      </Text>

      <View className="h-37.5 items-center justify-center">
        <Text className="font-poppins-medium text-xs text-text-tertiary">{message}</Text>

        {isError && onRetry && (
          <Pressable className="mt-2" onPress={onRetry}>
            <Text className="font-poppins-semibold text-xs text-primary">Try again</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
