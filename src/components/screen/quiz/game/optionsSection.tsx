import { memo } from "react";
import { View } from "react-native";
import { QuizQuestionCard } from "@/components/quiz";
import type { QuizQuestion } from "@/types/quiz-game";
import { OptionCard } from "@/components/quiz/optionCard";

type QuizOptionsSectionProps =  {
    questionIndex: number;
    quiz: QuizQuestion
    gameId: string
}; 

const QuizOptionsSection = ({
    questionIndex,
    quiz,
    gameId
}: QuizOptionsSectionProps) => {
    return (
        <View style={{ flex: 1, marginTop: 12 }}>

            <QuizQuestionCard>
                {quiz.question}
            </QuizQuestionCard>

            {/* <QuizPowerUps /> */}
            <OptionCard gameId={gameId} questionIndex={questionIndex} quiz={quiz} />
        </View>
    );
};


export default memo(QuizOptionsSection);