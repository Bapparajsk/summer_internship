import { ScreenWrapper } from '@/components/screen'
import { CompletionHero, CompletionAtmosphere, PerformanceCard, ParticipantUser, Participant } from '@/components/screen/quiz/completionWaitingRoom'
import { WaitingExperience } from '@/components/screen/quiz/completionWaitingRoom/waitingExperience';
import { RoomInfoHeader } from '@/components/screen/quiz/waitingRoom'
import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native'

const participants: Participant[] = [
    {
        id: '1',
        name: 'Bapparaj',
        avatar: "bear",
        status: 'submitted',
        duration: '04:32',
        isCurrentUser: true,
    },
    {
        id: '2',
        name: 'Arjun Das',
        avatar: 'cool',
        status: 'submitted',
        duration: '04:55',
    },
    {
        id: '3',
        name: 'Rahul Sen',
        avatar: 'frog',
        status: 'submitted',
        currentQuestion: 18,
        totalQuestions: 20,
    },
    {
        id: '4',
        name: 'Anik Roy',
        avatar: 'ghost',
        status: 'submitted',
        duration: '05:10',
    },
    {
        id: '5',
        name: 'Sayan Paul',
        avatar: 'shy',
        status: 'submitted',
        currentQuestion: 16,
        totalQuestions: 20,
    },
    {
        id: '6',
        name: 'Riya Ghosh',
        avatar: 'sparkle',
        status: 'submitted',
    },
];

type LocalSearchParams = {
    gameResult?: string;
    gameDetails?: string;
    isRoom?: "true" | "false";
}

export default function CompletionWaitingRoomScreen() {

    const { gameDetails, gameResult, isRoom } = useLocalSearchParams<LocalSearchParams>();


    if (!gameDetails || !gameResult || isRoom === undefined) {
        return (
            <ScreenWrapper
                path={"quiz/waiting-room"}
                showFooter={false}
                paddingTop={10}
            >
                <View className="items-center px-4">
                    <Text className="mb-2 text-center font-poppins-semibold text-xl tracking-tight text-text-primary">
                        Invalid Room Info
                    </Text>
                </View>
            </ScreenWrapper>
        )
    }

    return (
        <ScreenWrapper
            path={"quiz/waiting-room"}
            showFooter={false}
            paddingTop={10}
        >
            <RoomInfoHeader
                headerInfo={gameDetails}
            />
            <View className="relative overflow-hidden rounded-[38px] border border-border bg-surface-container-low">

                {/* Animated background */}
                <CompletionAtmosphere />

                {/* Foreground content */}
                <View className="z-10 items-center">
                    <CompletionHero
                        percentage={100}
                        title="You're all done!"
                        description="Your answers have been submitted successfully."
                    />
                </View>
            </View>
            <PerformanceCard
                score={18}
                totalQuestions={20}
                correct={18}
                incorrect={2}
                duration="04:32"
                xp={360}
                isProvisional
            />
            <ParticipantUser
                participants={participants}
                onViewLeaderboard={() => {
                    
                }}
            />
            <WaitingExperience />
        </ScreenWrapper>
    )
}