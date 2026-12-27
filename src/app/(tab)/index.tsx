import { QuickQuizCard, TopicSelection, WeeklyActivity, WeeklyLeaderboard, ProgressStats, DailyTip } from "@/components/screen/overview";
import { ContentWrapper, ScreenWrapper } from "@/components/screen";
import { useScrollStore } from "@/store/scroll-store";
import { useAnimatedScrollHandler } from "react-native-reanimated";
import { useRouter } from "expo-router";

const tip = {
  id: "dbms-1",
  topic: "DBMS",
  label: "Remember",
  text: "A database index can significantly reduce lookup cost.",
  highlight: "O(1)"
}

export default function OverviewScreen() {

  const router = useRouter();

  const scrollY = useScrollStore(
    (state) => state.scrollY.index
  );

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.set(event.contentOffset.y);
    },
  });


  return (
    <ScreenWrapper path="/(tab)/index" onScroll={scrollHandler} SCREEN_HORIZONTAL_PADDING={0}>
      <ContentWrapper>
        <QuickQuizCard 
          onStart={() => router.push("/explore")}
        />
      </ContentWrapper>
      <TopicSelection 
        onPress={() => router.push("/explore")}
      />
      <ContentWrapper>
        <WeeklyActivity />
      </ContentWrapper>
      <ContentWrapper>
        <WeeklyLeaderboard />
      </ContentWrapper>
      <ContentWrapper>
        <ProgressStats />
      </ContentWrapper>
      <ContentWrapper>
        <DailyTip tip={tip} />
      </ContentWrapper>
    </ScreenWrapper>
  );
}