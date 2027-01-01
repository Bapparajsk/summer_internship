import { memo, useEffect, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useQuizTimerStore } from '@/store/quiz';
import { QuizQuestionContent } from './quizQuestionContent';
import { QuizQuestionViewer } from './quizQuestionViewer';

type QuizQuestionCardProps = {
    children: string;
    availableHeight?: number;
    questionNumber?: number;
};

const QuizQuestionCard = memo(({
    children,
    availableHeight,
    questionNumber,
}: QuizQuestionCardProps) => {
    const { height: windowHeight } = useWindowDimensions();
    const timeLeft = useQuizTimerStore(state => state.timeLeft);
    const [measurement, setMeasurement] = useState({
        question: '',
        height: 0,
    });
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const responsiveHeight =
        availableHeight && availableHeight > 0
            ? availableHeight
            : windowHeight;
    const previewHeight = Math.min(
        140,
        Math.max(120, responsiveHeight * 0.28)
    );
    const isOverflowing =
        measurement.question === children &&
        measurement.height > previewHeight + 1;

    useEffect(() => {
        if (isViewerOpen && timeLeft === 0) {
            setIsViewerOpen(false);
        }
    }, [isViewerOpen, timeLeft]);

    useEffect(() => {
        setIsViewerOpen(false);
    }, [children, questionNumber]);

    return (
        <View className='mb-5'>
            <View className="relative overflow-hidden rounded-3xl border border-white/30 bg-white/4 p-3.5">
                <View
                    pointerEvents="none"
                    style={{
                        position: 'absolute',
                        left: 14,
                        right: 14,
                        top: 14,
                        opacity: 0,
                    }}
                    onLayout={({ nativeEvent }) => {
                        const nextHeight = nativeEvent.layout.height;
                        setMeasurement(previous => {
                            if (
                                previous.question === children &&
                                Math.abs(previous.height - nextHeight) < 1
                            ) {
                                return previous;
                            }
                            return {
                                question: children,
                                height: nextHeight,
                            };
                        });
                    }}
                >
                    <QuizQuestionContent question={children} />
                </View>

                <View
                    style={isOverflowing ? { height: previewHeight } : undefined}
                    className="overflow-hidden"
                >
                    <View>
                        <QuizQuestionContent question={children} />
                    </View>
                </View>

                {isOverflowing ? (
                    <>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="View full question"
                            onPress={() => setIsViewerOpen(true)}
                            className="mt-2 self-start"
                        >
                            <Text className="font-poppins-semibold text-sm text-primary">
                                View full question
                            </Text>
                        </Pressable>
                    </>
                ) : null}
            </View>

            {isViewerOpen ? (
                <QuizQuestionViewer
                    question={children}
                    questionNumber={questionNumber}
                    onClose={() => setIsViewerOpen(false)}
                />
            ) : null}
        </View>
    );
});

QuizQuestionCard.displayName = "QuizQuestionCard"

export {
    QuizQuestionCard
}

