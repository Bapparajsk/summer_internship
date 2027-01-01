import { ScrollView } from 'react-native';
import { memo, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';

import {
    useQuizNavigationStore,
} from '@/store/quiz';

import { QuizOption, QuizStatus } from './option';
import type { QuizQuestion } from '@/types/quiz-game';
import { roomEvents } from '@/events/roomEvents';
import { shuffleArray } from '@/utils/quiz/shuffleArray';

const EMPTY_SELECTED_OPTION_IDS: string[] = [];

export type OptionCardProps = {
    gameId: string;
    questionIndex: number;
    quiz: QuizQuestion;
    randomizeOptions: boolean;
    showCorrectAnswers: boolean;
    onSubmitAnswer: (
        questionIndex: number,
        questionId: string,
        selectedOptionIds: string[],
        shouldAdvance?: boolean
    ) => boolean;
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
    randomizeOptions,
    showCorrectAnswers,
    onSubmitAnswer,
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
        if (status !== 'unanswered' && status !== 'failed') return;

        const selectedOptionIds = [id];
        if (!onSubmitAnswer(questionIndex, quiz.id, selectedOptionIds, true)) return;

        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, [status, onSubmitAnswer, questionIndex, quiz.id]);

    // Handle 50/50 event
    const handleFiftyFiftyEvent = useCallback(() => {
        if (status !== 'unanswered' && status !== 'failed') return;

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

    const quizOptions = useMemo(
        () => randomizeOptions ? shuffleArray(quiz.options) : quiz.options,
        [quiz.id, quiz.options, randomizeOptions]
    );

    return (
        <ScrollOptionCard>
            {quizOptions.map((option, optionIndex) => {

                let optionStatus: QuizStatus = 'unanswered';

                if (selectedOptionIds.includes(option.id)) {
                    optionStatus = status === 'correct' || status === 'incorrect'
                        ? (showCorrectAnswers ? status : 'selected')
                        : 'selected';
                }

                return (
                    <QuizOption
                        key={option.id}
                        letter={String.fromCharCode(65 + optionIndex)}
                        option={option.text}
                        id={option.id}
                        status={optionStatus}
                        onPress={handleSelect}
                        disabled={hiddenOptions.includes(option.id) || (status !== 'unanswered' && status !== 'failed')}
                        isFalse={hiddenOptions.includes(option.id)}
                    />
                );
            })}
        </ScrollOptionCard>
    );
});

OptionCard.displayName = 'OptionCard';