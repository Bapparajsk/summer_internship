import { 
  SettingScreenWrapper, 
  NotificationsSection, 
  PreferencesSection, 
  StorageDataSection, 
  PrivacySecuritySection, 
  SignOutButton 
} from '@/components/screen/setting'
import { useRouter } from 'expo-router'

export default function SettingScreen() {
  const router = useRouter()

  return (
    <SettingScreenWrapper 
      path='index' 
      backTitle='Profile' 

      header={{
        title: 'Settings',
        subtitle: 'Personalize your QuizFlow experience.'
      }}
    >
      <PreferencesSection />
      <NotificationsSection />
      <StorageDataSection />
      <PrivacySecuritySection />
      <SignOutButton onPress={() => router.replace('/sign-out')} />
    </SettingScreenWrapper>
  )
}