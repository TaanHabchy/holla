import { useCallback, useState } from 'react';
import {
  FlatList,
  Linking,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAvailableFriends, type Friend } from '../../hooks/useAvailableFriends';
import { useMyStatus } from '../../hooks/useMyStatus';
import { syncContacts } from '../../lib/syncContacts';

export function FriendListScreen() {
  const { friends, loading, refresh } = useAvailableFriends();
  const { isAvailable, setAvailable, loading: statusLoading } = useMyStatus();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await syncContacts();
    } finally {
      await refresh();
      setRefreshing(false);
    }
  }, [refresh]);

  const callFriend = (friend: Friend) => {
    if (!friend.phone_number) return;
    Linking.openURL(`tel:${friend.phone_number}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>I'm free to talk</Text>
        <Switch value={isAvailable} onValueChange={setAvailable} disabled={statusLoading} />
      </View>
      <FlatList
        data={friends}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={friends.length === 0 ? styles.emptyContainer : undefined}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.empty}>
              No friends on Holla yet. Ask a friend already in your contacts to join, then
              pull to refresh.
            </Text>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => callFriend(item)}>
            <View style={[styles.dot, item.isAvailable ? styles.dotAvailable : styles.dotUnavailable]} />
            <Text style={styles.name}>{item.display_name ?? 'Friend'}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  toggleLabel: { fontSize: 16, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotAvailable: { backgroundColor: '#2ecc71' },
  dotUnavailable: { backgroundColor: '#ccc' },
  name: { fontSize: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#666', paddingHorizontal: 32 },
});
