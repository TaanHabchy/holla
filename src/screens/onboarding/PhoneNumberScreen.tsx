import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { supabase } from '../../lib/supabase';
import { normalizeToE164 } from '../../lib/phone';
import { refreshProfile } from '../../hooks/useSession';
import { useSessionStore } from '../../state/sessionStore';
import { DismissKeyboardView } from '../../components/DismissKeyboardView';
import { Button } from '../../components/Button';
import type { RootStackParamList } from '../../navigation/RootNavigator';
import { colors, radius, spacing, typography } from '../../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'PhoneNumber'>;

export function PhoneNumberScreen({ navigation }: Props) {
  const userId = useSessionStore((s) => s.session?.user.id);
  const [rawNumber, setRawNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const e164 = normalizeToE164(rawNumber);
    if (!e164 || !userId) {
      setError('Enter a valid phone number, including country code (e.g. +1 555 123 4567).');
      return;
    }
    setError(null);
    setLoading(true);
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ phone_number: e164 })
      .eq('id', userId);
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    await refreshProfile();
    navigation.replace('ContactsPermission');
  };

  return (
    <DismissKeyboardView style={styles.container}>
      <Text style={styles.title}>What's your phone number?</Text>
      <Text style={styles.body}>
        This is how friends who have you in their contacts will find you — it's shown to mutual
        friends only.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="+1 555 123 4567"
        placeholderTextColor={colors.placeholder}
        keyboardType="phone-pad"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
        autoFocus
        value={rawNumber}
        onChangeText={setRawNumber}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Continue" onPress={handleSubmit} loading={loading} />
    </DismissKeyboardView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  title: { ...typography.title, color: colors.text },
  body: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  error: { color: colors.danger },
});
