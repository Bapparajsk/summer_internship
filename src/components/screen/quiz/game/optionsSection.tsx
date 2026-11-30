import { memo } from "react";
import { View } from "react-native";
import { QuizQuestionCard } from "@/components/quiz";
import type { QuizQuestion } from "@/types/quiz-game";
import { OptionCard } from "@/components/quiz/optionCard";

type QuizOptionsSectionProps =  {
    questionIndex: number;
    quiz: QuizQuestion
    gameId: string
    onSubmitAnswer: (
        questionIndex: number,
        questionId: string,
        selectedOptionIds: string[],
        shouldAdvance?: boolean
    ) => boolean;
}; 

const QuizOptionsSection = ({
    questionIndex,
    quiz,
    gameId,
    onSubmitAnswer,
}: QuizOptionsSectionProps) => {
    return (
        <View style={{ flex: 1, marginTop: 12 }}>

            <QuizQuestionCard>
                {quiz.question}
            </QuizQuestionCard>

            {/* <QuizPowerUps /> */}
            <OptionCard
                gameId={gameId}
                questionIndex={questionIndex}
                quiz={quiz}
                onSubmitAnswer={onSubmitAnswer}
            />
        </View>
    );
};


export default memo(QuizOptionsSection);