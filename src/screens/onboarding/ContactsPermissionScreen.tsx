import { useState } from 'react';
import { Button, Linking, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { requestContactsPermission } from '../../lib/contacts';
import type { OnboardingStackParamList } from '../../navigation/OnboardingStack';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'ContactsPermission'>;

export function ContactsPermissionScreen({ navigation }: Props) {
  const [denied, setDenied] = useState(false);

  const handleContinue = async () => {
    const granted = await requestContactsPermission();
    if (granted) {
      navigation.replace('Syncing');
    } else {
      setDenied(true);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find your friends on Holla</Text>
      <Text style={styles.body}>
        Holla only ever sends scrambled (hashed) versions of your contacts' phone numbers —
        never names, never raw numbers — to check who else is already on Holla. We never
        contact anyone in your list on your behalf, and you only ever see someone's status if
        they have you in their contacts too.
      </Text>
      {denied ? (
        <>
          <Text style={styles.body}>
            Contacts access was denied. You can grant it later from Settings.
          </Text>
          <Button title="Open Settings" onPress={() => Linking.openSettings()} />
        </>
      ) : (
        <Button title="Continue" onPress={handleContinue} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  title: { fontSize: 22, fontWeight: '600' },
  body: { fontSize: 15, color: '#444', lineHeight: 21 },
});
