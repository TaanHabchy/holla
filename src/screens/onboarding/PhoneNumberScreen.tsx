import { useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, TextInput } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { supabase } from '../../lib/supabase';
import { normalizeToE164 } from '../../lib/phone';
import { refreshProfile } from '../../hooks/useSession';
import { useSessionStore } from '../../state/sessionStore';
import { DismissKeyboardView } from '../../components/DismissKeyboardView';
import type { OnboardingStackParamList } from '../../navigation/OnboardingStack';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'PhoneNumber'>;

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
        keyboardType="phone-pad"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
        autoFocus
        value={rawNumber}
        onChangeText={setRawNumber}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <ActivityIndicator /> : <Button title="Continue" onPress={handleSubmit} />}
    </DismissKeyboardView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 22, fontWeight: '600' },
  body: { fontSize: 14, color: '#666' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 16 },
  error: { color: '#d33' },
});
