import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { syncContacts } from '../../lib/syncContacts';
import { refreshProfile } from '../../hooks/useSession';

export function SyncingScreen() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        await syncContacts();
        await refreshProfile();
      } catch {
        setError('Something went wrong syncing your contacts. Try again from your profile.');
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <>
          <ActivityIndicator size="large" />
          <Text style={styles.label}>Finding friends already on Holla…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  label: { fontSize: 15, color: '#444' },
  error: { color: '#d33', textAlign: 'center' },
});
