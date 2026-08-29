import { ActivityIndicator, View } from 'react-native';
import { DarkTheme, NavigationContainer, type LinkingOptions, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { useSessionBootstrap } from '../hooks/useSession';
import { useSessionStore } from '../state/sessionStore';
import { SettingsHeaderButton } from '../components/SettingsHeaderButton';
import { EmailEntryScreen } from '../screens/auth/EmailEntryScreen';
import { FriendListScreen } from '../screens/main/FriendListScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { colors } from '../theme/theme';

const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

// Contacts-based onboarding (PhoneNumberScreen, ContactsPermissionScreen,
// SyncingScreen) is temporarily bypassed — sign-in goes straight to the
// friend list, and friends are added manually for now. Those screens/files
// are left in place, just not routed to, so this is easy to re-enable later.
//
// A single navigator with real, named routes for every screen the app can be
// in — no separate navigators swapped in/out, so there's one definitive
// route graph and a Settings screen (with sign-out) reachable from anywhere.
export type RootStackParamList = {
  EmailEntry: undefined;
  // Not currently routed to (see note above) but kept in the type so the
  // screen files themselves still type-check while dormant.
  PhoneNumber: undefined;
  ContactsPermission: undefined;
  Syncing: undefined;
  FriendList: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL('/')],
  config: {
    screens: {
      EmailEntry: 'sign-in',
      FriendList: '',
      Settings: 'settings',
    },
  },
};

export function RootNavigator() {
  useSessionBootstrap();
  const session = useSessionStore((s) => s.session);
  const initializing = useSessionStore((s) => s.initializing);

  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking} theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerTitleStyle: { fontWeight: '700' } }}>
        {!session ? (
          <Stack.Screen name="EmailEntry" component={EmailEntryScreen} options={{ title: 'Sign In' }} />
        ) : (
          <>
            <Stack.Screen
              name="FriendList"
              component={FriendListScreen}
              options={({ navigation }) => ({
                title: 'Holla',
                headerRight: () => <SettingsHeaderButton navigation={navigation} />,
              })}
            />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
