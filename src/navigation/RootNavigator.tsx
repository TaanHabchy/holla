import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useSessionBootstrap } from '../hooks/useSession';
import { useSessionStore } from '../state/sessionStore';
import { AuthStack } from './AuthStack';
import { OnboardingStack } from './OnboardingStack';
import { AppStack } from './AppStack';

export function RootNavigator() {
  useSessionBootstrap();
  const session = useSessionStore((s) => s.session);
  const profile = useSessionStore((s) => s.profile);
  const initializing = useSessionStore((s) => s.initializing);

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!session ? <AuthStack /> : !profile?.onboarding_complete ? <OnboardingStack /> : <AppStack />}
    </NavigationContainer>
  );
}
