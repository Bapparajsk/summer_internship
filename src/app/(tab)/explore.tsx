import { ScreenWrapper } from '@/components/screen';
import { QuizExploreControls, TrendingSections, QuizContainer } from "@/components/screen/explore";
import { useScrollStore } from '@/store/scroll-store';
import { useCallback, useState } from 'react';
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

  const handleSubjectChange = useCallback((
    subjectId: string | undefined,
    subjectName?: string
  ) => {
    setSubject({ id: subjectId, name: subjectName });
  }, []);

  const clearSubject = useCallback(() => setSubject({}), []);

  return (
    <ScreenWrapper path="/(tab)/explore" onScroll={scrollHandler}>
      <QuizExploreControls
        subjectId={subject.id}
        onSubjectChange={handleSubjectChange}
      />
      <TrendingSections/>
      <QuizContainer
        subjectId={subject.id}
        subjectName={subject.name}
        onSubjectClear={clearSubject}
      />
    </ScreenWrapper>
  )
}