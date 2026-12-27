import { ScreenWrapper } from '@/components/screen';
import { QuizExploreControls, TrendingSections, QuizContainer } from "@/components/screen/explore";
import { useScrollStore } from '@/store/scroll-store';
import { useState } from 'react';
import { useAnimatedScrollHandler } from 'react-native-reanimated';

export default function ExploreScreen() {
  const [subjectId, setSubjectId] = useState<string>();

  const scrollY = useScrollStore(
    (state) => state.scrollY.explore
  );

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.set(event.contentOffset.y);
    },
  });

  return (
    <ScreenWrapper path="/(tab)/explore" onScroll={scrollHandler}>
      <QuizExploreControls onSubjectChange={setSubjectId} />
      <TrendingSections/>
      <QuizContainer subjectId={subjectId} />
    </ScreenWrapper>
  )
}