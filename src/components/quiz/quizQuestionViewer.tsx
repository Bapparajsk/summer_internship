import { memo, useEffect, useRef } from 'react';
import { BackHandler, Pressable, ScrollView, Text, View } from 'react-native';
import { BottomSheet, type BottomSheetRef } from 'heroui-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { QuizQuestionContent } from './quizQuestionContent';

type QuizQuestionViewerProps = {
    question: string;
    questionNumber?: number;
    onClose: () => void;
};

export const QuizQuestionViewer = memo(({
    question,
    questionNumber,
    onClose,
}: QuizQuestionViewerProps) => {
    const sheetRef = useRef<BottomSheetRef>(null);
    const insets = useSafeAreaInsets();

    useEffect(() => {
        void sheetRef.current?.present(0);
    }, []);

    useEffect(() => {
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            sheetRef.current?.dismiss();
            return true;
        });
        return () => subscription.remove();
    }, []);

    const close = () => {
        void sheetRef.current?.dismiss();
    };

    return (
        <BottomSheet
            ref={sheetRef}
            detents={[0.95]}
            lazy={false}
            dismissible
            onDidDismiss={onClose}
        >
            <BottomSheet.Content
                className="h-full px-4"
                style={{ paddingBottom: Math.max(insets.bottom, 12) }}
            >
                <View className="flex-row items-center justify-between border-b border-border-subtle pb-3">
                    <View>
                        <Text className="font-poppins-medium text-[10px] uppercase tracking-wider text-text-tertiary">
                            Full question
                        </Text>
                        {questionNumber ? (
                            <Text className="mt-0.5 font-poppins-semibold text-base text-text-primary">
                                Question {questionNumber}
                            </Text>
                        ) : null}
                    </View>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Close full question"
                        onPress={close}
                        className="size-10 items-center justify-center rounded-full border border-border-subtle bg-surface-container-high"
                    >
                        <Ionicons name="close" size={20} color="#F8FAFC" />
                    </Pressable>
                </View>

                <ScrollView
                    className="flex-1"
                    nestedScrollEnabled
                    showsVerticalScrollIndicator
                    contentContainerClassName="py-4"
                >
                    <QuizQuestionContent question={question} expanded />
                </ScrollView>

                <View className="border-t border-border-subtle pt-3">
                    <Pressable
                        accessibilityRole="button"
                        onPress={close}
                        className="h-12 items-center justify-center rounded-xl border border-primary/40 bg-primary/10"
                    >
                        <Text className="font-poppins-semibold text-sm text-primary">
                            Back to answers
                        </Text>
                    </Pressable>
                </View>
            </BottomSheet.Content>
        </BottomSheet>
    );
});

QuizQuestionViewer.displayName = 'QuizQuestionViewer';
