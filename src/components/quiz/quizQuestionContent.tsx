import { memo, useMemo } from 'react';
import { ScrollView, Text } from 'react-native';
import { QuizCodeBlock } from './quizCodeBlock';
import { ScrollShadow } from 'heroui-native/scroll-shadow';

type QuestionSegment =
    | { type: 'text'; value: string }
    | { type: 'code'; value: string; language?: string };

type QuizQuestionContentProps = {
    question: string;
    expanded?: boolean;
};

const parseQuestion = (question: string): QuestionSegment[] => {
    if (!question) return [];

    const segments: QuestionSegment[] = [];
    const lines = question.replace(/\r\n/g, '\n').split('\n');
    let textLines: string[] = [];
    let codeLines: string[] | null = null;
    let language: string | undefined;

    const flushText = () => {
        if (textLines.length === 0) return;
        const value = textLines.join('\n').trim();
        if (value) segments.push({ type: 'text', value });
        textLines = [];
    };

    for (const line of lines) {
        const fence = /^```([^\s`]*)?\s*$/.exec(line);

        if (fence) {
            if (codeLines) {
                segments.push({
                    type: 'code',
                    value: codeLines.join('\n').replace(/\n$/, ''),
                    language,
                });
                codeLines = null;
                language = undefined;
            } else {
                flushText();
                codeLines = [];
                language = fence[1]?.trim() || undefined;
            }
        } else if (codeLines) {
            codeLines.push(line);
        } else {
            textLines.push(line);
        }
    }

    flushText();
    if (codeLines) {
        segments.push({
            type: 'text',
            value: `\`\`\`${language ? language : ''}\n${codeLines.join('\n')}`,
        });
    }

    return segments;
};

export const QuizQuestionContent = memo(({
    question,
    expanded = false,
}: QuizQuestionContentProps) => {
    const segments = useMemo(() => parseQuestion(question), [question]);

    return (
        <ScrollShadow >
            <ScrollView
                nestedScrollEnabled
                showsVerticalScrollIndicator
                className="pr-0.5"
            >
                {segments.map((segment, index) =>
                    segment.type === 'code' ? (
                        <QuizCodeBlock
                            key={`code-${index}`}
                            code={segment.value}
                            language={segment.language}
                            expanded={expanded}
                        />
                    ) : (
                        <Text
                            key={`text-${index}`}
                            selectable
                            className="text-lg leading-7 text-text-primary font-poppins-semibold"
                        >
                            {segment.value}
                        </Text>
                    )
                )}
            </ScrollView>
        </ScrollShadow>
    );
});

QuizQuestionContent.displayName = 'QuizQuestionContent';
