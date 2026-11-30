import { ScrollView } from 'react-native';
import { memo, ReactNode, useCallback, useEffect, useState } from 'react';
import * as Haptics from 'expo-haptics';

import {
    selectNavigationOptions,
    useQuizNavigationStore,
} from '@/store/quiz';

import { QuizOption, QuizStatus } from './option';
import type { QuizQuestion } from '@/types/quiz-game';
import { roomEvents } from '@/events/roomEvents';

const EMPTY_SELECTED_OPTION_IDS: string[] = [];

export type OptionCardProps = {
    gameId: string;
    questionIndex: number;
    quiz: QuizQuestion;
};

const ScrollOptionCard = memo(({ children }: { children: ReactNode }) => {
    const [isScrollable, setIsScrollable] = useState(false);
    const [containerHeight, setContainerHeight] = useState(0);

    return (
        <ScrollView
            className={`flex-1 ${isScrollable ? 'pr-2' : ''}`}
            nestedScrollEnabled
            showsVerticalScrollIndicator={isScrollable}
            onLayout={(e) =>
                setContainerHeight(e.nativeEvent.layout.height)
            }
            onContentSizeChange={(_, contentHeight) =>
                setIsScrollable(contentHeight > containerHeight)
            }
        >
            {children}
        </ScrollView>
    );
});

ScrollOptionCard.displayName = 'ScrollOptionCard';

export const OptionCard = memo(({
    gameId,
    questionIndex,
    quiz,
}: OptionCardProps) => {

    // Hidden options for this question only
    const [hiddenOptions, setHiddenOptions] = useState<string[]>([]);

    const status = useQuizNavigationStore(
        state => state.navigations[questionIndex]?.status ?? 'unanswered'
    );

    const selectedOptionIds = useQuizNavigationStore(
        state => state.navigations[questionIndex]?.selectedOptionIds ?? EMPTY_SELECTED_OPTION_IDS
    );

    const handleSelect = useCallback((id: string) => {
        if (status !== 'unanswered') return;

        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        if (quiz.type === 'MULTIPLE_CHOICE') {
            const nextSelectedOptionIds = selectedOptionIds.includes(id)
                ? selectedOptionIds.filter(optionId => optionId !== id)
                : [...selectedOptionIds, id];
            selectNavigationOptions({
                index: questionIndex,
                selectedOptionIds: nextSelectedOptionIds,
            });
        } else {
            selectNavigationOptions({
                index: questionIndex,
                selectedOptionIds: [id],
            });
        }
    }, [status, quiz.type, selectedOptionIds, questionIndex]);

    // Handle 50/50 event
    const handleFiftyFiftyEvent = useCallback(() => {
        if (status !== 'unanswered') return;

        const unselectedOptions = quiz.options.filter(
            option => !selectedOptionIds.includes(option.id)
        );

        if (unselectedOptions.length < 2) return;

        const shuffled = [...unselectedOptions];

        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        const hiddenOptionIds = shuffled.slice(0, 2).map(option => option.id);

        setHiddenOptions(prev => [
            ...new Set([...prev, ...hiddenOptionIds]),
        ]);

    }, [status, quiz.options, selectedOptionIds]);



    useEffect(() => {
        return roomEvents.subscribe(
            'lifelineUsed',
            gameId,
            handleFiftyFiftyEvent
        );
    }, [handleFiftyFiftyEvent, gameId]);

    return (
        <ScrollOptionCard>
            {quiz.options.map((option, optionIndex) => {
                
                let optionStatus: QuizStatus = 'unanswered';

                if (selectedOptionIds.includes(option.id)) {
                    optionStatus = status === 'unanswered'
                        ? 'selected'
                        : status;
                }
                
                return (
                    <QuizOption
                        key={option.id}
                        letter={String.fromCharCode(65 + optionIndex)}
                        option={option.text}
                        id={option.id}
                        status={optionStatus}
                        onPress={handleSelect}
                        disabled={hiddenOptions.includes(option.id) || status !== 'unanswered'}
                        isFalse={hiddenOptions.includes(option.id)}
                    />
                );
            })}
        </ScrollOptionCard>
    );
});

OptionCard.displayName = 'OptionCard';