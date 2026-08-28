import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EmailEntryScreen } from '../screens/auth/EmailEntryScreen';

export type AuthStackParamList = {
  EmailEntry: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="EmailEntry" component={EmailEntryScreen} options={{ title: 'Sign In' }} />
    </Stack.Navigator>
  );
}
