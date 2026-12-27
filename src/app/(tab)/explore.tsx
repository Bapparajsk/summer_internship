import { ScreenWrapper } from '@/components/screen';
import { QuizExploreControls, TrendingSections, QuizContainer } from "@/components/screen/explore";
import { useScrollStore } from '@/store/scroll-store';
import { useState } from 'react';
import { useAnimatedScrollHandler } from 'react-native-reanimated';

export default function ExploreScreen() {
  const [subject, setSubject] = useState<{ id?: string; name?: string }>({});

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
      <QuizExploreControls
        subjectId={subject.id}
        onSubjectChange={(subjectId, subjectName) => {
          setSubject({ id: subjectId, name: subjectName });
        }}
      />
      <TrendingSections/>
      <QuizContainer
        subjectId={subject.id}
        subjectName={subject.name}
        onSubjectClear={() => setSubject({})}
      />
    </ScreenWrapper>
  )
}