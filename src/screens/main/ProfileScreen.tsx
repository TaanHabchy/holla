import { Button, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useSessionStore } from '../../state/sessionStore';

export function ProfileScreen() {
  const profile = useSessionStore((s) => s.profile);

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{profile?.display_name ?? 'You'}</Text>
      <Button title="Sign Out" onPress={() => supabase.auth.signOut()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  name: { fontSize: 20, fontWeight: '600' },
});
