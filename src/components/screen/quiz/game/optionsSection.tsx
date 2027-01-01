import { memo } from "react";
import { View } from "react-native";
import { QuizQuestionCard } from "@/components/quiz";
import type { QuizQuestion } from "@/types/quiz-game";
import { OptionCard } from "@/components/quiz/optionCard";

type QuizOptionsSectionProps =  {
    questionIndex: number;
    quiz: QuizQuestion
    gameId: string
    randomizeOptions: boolean;
    showCorrectAnswers: boolean;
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
    randomizeOptions,
    showCorrectAnswers,
    onSubmitAnswer,
}: QuizOptionsSectionProps) => {
    return (
        <View style={{ flex: 1, marginTop: 12 }}>

            <QuizQuestionCard
                questionNumber={questionIndex + 1}
            >
                {quiz.question}
            </QuizQuestionCard>

            {/* <QuizPowerUps /> */}
            <OptionCard
                gameId={gameId}
                questionIndex={questionIndex}
                quiz={quiz}
                randomizeOptions={randomizeOptions}
                showCorrectAnswers={showCorrectAnswers}
                onSubmitAnswer={onSubmitAnswer}
            />
        </View>
    );
};


export default memo(QuizOptionsSection);