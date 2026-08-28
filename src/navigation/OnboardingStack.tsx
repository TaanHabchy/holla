import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PhoneNumberScreen } from '../screens/onboarding/PhoneNumberScreen';
import { ContactsPermissionScreen } from '../screens/onboarding/ContactsPermissionScreen';
import { SyncingScreen } from '../screens/onboarding/SyncingScreen';

export type OnboardingStackParamList = {
  PhoneNumber: undefined;
  ContactsPermission: undefined;
  Syncing: undefined;
};

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export function OnboardingStack() {
  return (
    <Stack.Navigator>
      {/*<Stack.Screen name="PhoneNumber" component={PhoneNumberScreen} options={{ title: 'Your Number' }} />*/}
      <Stack.Screen
        name="ContactsPermission"
        component={ContactsPermissionScreen}
        options={{ title: 'Find Your Friends' }}
      />
      <Stack.Screen name="Syncing" component={SyncingScreen} options={{ title: 'Syncing' }} />
    </Stack.Navigator>
  );
}
