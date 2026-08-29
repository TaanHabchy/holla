import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { requestContactsPermission } from '../../lib/contacts';
import type { RootStackParamList } from '../../navigation/RootNavigator';
import { Button } from '../../components/Button';
import { colors, spacing, typography } from '../../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ContactsPermission'>;

export function ContactsPermissionScreen({ navigation }: Props) {
  const [denied, setDenied] = useState(false);

  const handleContinue = async () => {
      navigation.replace('Syncing');
    // const granted = await requestContactsPermission();
    // if (granted) {
    //   navigation.replace('Syncing');
    // } else {
    //   setDenied(true);
    // }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find your friends on Holla</Text>
      <Text style={styles.body}>
        Holla checks your contacts' phone numbers to see who else is already on Holla. We never
        contact anyone in your list on your behalf, and you only ever see someone's status if
        they have you in their contacts too.
      </Text>
      {denied ? (
        <>
          <Text style={styles.body}>
            Contacts access was denied. You can grant it later from your device's Settings app.
          </Text>
          <Button title="Open Device Settings" onPress={() => Linking.openSettings()} variant="secondary" />
        </>
      ) : (
        <Button title="Continue" onPress={handleContinue} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
    backgroundColor: colors.background,
  },
  title: { ...typography.title, color: colors.text },
  body: { fontSize: 15, color: colors.textSecondary, lineHeight: 22 },
});
