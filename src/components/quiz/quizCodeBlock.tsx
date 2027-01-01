import { memo } from 'react';
import { ScrollView, Text, View } from 'react-native';

type QuizCodeBlockProps = {
    code: string;
    language?: string;
    expanded?: boolean;
};

export const QuizCodeBlock = memo(({
    code,
    language,
    expanded = false,
}: QuizCodeBlockProps) => {
    const codeText = (
        <Text
            selectable
            className="font-mono text-[13px] leading-6 text-text-primary"
        >
            {code}
        </Text>
    );

    return (
        <View className="my-2 overflow-hidden rounded-xl border border-border-subtle bg-surface-container-lowest">
            {language ? (
                <View className="border-b border-border-subtle px-3 py-2">
                    <Text className="font-poppins-medium text-[10px] uppercase tracking-wider text-text-tertiary">
                        {language}
                    </Text>
                </View>
            ) : null}
            {expanded ? (
                <ScrollView
                    horizontal
                    nestedScrollEnabled
                    showsHorizontalScrollIndicator
                    className="max-h-[70vh]"
                    contentContainerClassName="p-3"
                >
                    {codeText}
                </ScrollView>
            ) : (
                <View className="p-3">
                    {codeText}
                </View>
            )}
        </View>
    );
});

QuizCodeBlock.displayName = 'QuizCodeBlock';
