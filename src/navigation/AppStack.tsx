import { Button } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FriendListScreen } from '../screens/main/FriendListScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';

export type AppStackParamList = {
  FriendList: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="FriendList"
        component={FriendListScreen}
        options={({ navigation }) => ({
          title: 'Holla',
          headerRight: () => <Button title="Profile" onPress={() => navigation.navigate('Profile')} />,
        })}
      />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Stack.Navigator>
  );
}
