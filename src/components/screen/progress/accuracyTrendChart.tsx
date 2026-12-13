import { Fragment, useEffect, useMemo, useState } from "react";
import { LayoutChangeEvent, Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Line, Path, Stop } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { AccuracyPoint, ProgressColors } from "./accuracyTrend.types";
import { createAreaPath, createChartPoints, createSmoothPath } from "./accuracyTrend.utils";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const BACKGROUND = "#10141A";
const GRID = "#31353C";
const CHART_HEIGHT = 105;

type AccuracyTrendChartProps = {
  data: AccuracyPoint[];
  colors: ProgressColors;
};

export function AccuracyTrendChart({ data, colors }: AccuracyTrendChartProps) {
  const [chartWidth, setChartWidth] = useState(0);

  const points = useMemo(
    () => createChartPoints(data, Math.max(chartWidth, 1), CHART_HEIGHT),
    [data, chartWidth]
  );

  const linePath = useMemo(() => createSmoothPath(points), [points]);

  const areaPath = useMemo(
    () => createAreaPath(linePath, points, CHART_HEIGHT),
    [linePath, points]
  );

  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: 850,
      easing: Easing.out(Easing.cubic),
    });
  }, [linePath, progress]);

  const animatedLineProps = useAnimatedProps(() => ({
    strokeDashoffset: 1 - progress.get(),
    opacity: progress.get(),
  }));

  const animatedAreaProps = useAnimatedProps(() => ({
    opacity: progress.get() * 0.9,
  }));

  const lastPoint = points.at(-1);

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;

    if (width > 0 && width !== chartWidth) {
      setChartWidth(width);
    }
  };

  return (
    <View className="mt-1 w-full" onLayout={handleLayout}>
      {chartWidth > 0 && (
        <Fragment>
          <Svg width={chartWidth} height={128} viewBox={`0 0 ${chartWidth} ${CHART_HEIGHT}`}>
            <Defs>
              <LinearGradient id="accuracyAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.area} stopOpacity="0.26" />

                <Stop offset="1" stopColor={colors.area} stopOpacity="0" />
              </LinearGradient>
            </Defs>

            <Line
              x1="0"
              y1="20"
              x2={chartWidth}
              y2="20"
              stroke={GRID}
              strokeWidth="0.7"
              strokeDasharray="3 3"
            />

            <Line
              x1="0"
              y1="60"
              x2={chartWidth}
              y2="60"
              stroke={GRID}
              strokeWidth="0.7"
              strokeDasharray="3 3"
            />

            {areaPath && (
              <AnimatedPath
                d={areaPath}
                fill="url(#accuracyAreaGradient)"
                animatedProps={animatedAreaProps}
              />
            )}

            {linePath && (
              <AnimatedPath
                d={linePath}
                fill="none"
                stroke={colors.line}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                animatedProps={animatedLineProps}
              />
            )}

            {lastPoint && (
              <AnimatedCircle
                cx={lastPoint.x - 4}
                cy={lastPoint.y}
                r="4.5"
                fill={colors.marker}
                stroke={BACKGROUND}
                strokeWidth="2"
              />
            )}
          </Svg>

          <View className="mt-1 flex-row items-center justify-between px-1">
            {data.map((item, index) => {
              const shouldShow =
                data.length <= 4 ||
                index === 0 ||
                index === Math.floor((data.length - 1) / 2) ||
                index === data.length - 1;

              return (
                <Text
                  key={`${item.label}-${index}`}
                  className={`font-poppins-medium text-[9px] ${
                    index === data.length - 1 ? "text-primary" : "text-text-tertiary"
                  }`}
                >
                  {shouldShow ? item.label : ""}
                </Text>
              );
            })}
          </View>
        </Fragment>
      )}
    </View>
  );
}
