import { useCallback, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { Result } from '../storage/resultsStorage';
import { useTestDataService } from '../service/TestDataService';
import { useIsOnline } from '../network/network';
import { useRemote } from '../api/useRemote';
import { FONTS } from '../constants/fonts';

export default function ResultsScreen() {
  const service = useTestDataService();
  const isOnline = useIsOnline();
  const { data, loading, error, reload } = useRemote(() => service.getResults());
  const results = data?.data ?? [];
  const source = data?.source ?? null;

  const statusBannerText = !isOnline
    ? 'Tryb offline — dane z pamięci urządzenia'
    : source === 'cache'
      ? 'Dane z pamięci urządzenia'
      : source === 'network'
        ? 'Świeże dane z serwera'
        : null;
  const hasFocusedOnceRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (!hasFocusedOnceRef.current) {
        hasFocusedOnceRef.current = true;
        return;
      }
      void reload();
    }, [reload])
  );

  if (loading && results.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#111827" />
        <Text style={styles.statusText}>Ładowanie wyników...</Text>
      </View>
    );
  }

  if (error && results.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable
          style={styles.retryButton}
          onPress={() => void reload()}
        >
          <Text style={styles.retryButtonText}>Spróbuj ponownie</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList<Result>
      data={results}
      keyExtractor={(item) => item.id}
      style={styles.flatList}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={() => void reload()}
          colors={['#111827']}
          tintColor="#111827"
        />
      }
      ListHeaderComponent={
        error || statusBannerText ? (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>
              {error ?? statusBannerText}
            </Text>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <Text style={styles.emptyText}>Brak zapisanych wyników.</Text>
      }
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={styles.info}>
            <Text style={styles.nick}>{item.nick}</Text>
            <Text style={styles.meta}>
              {item.type} · {item.date}
            </Text>
          </View>
          <Text style={styles.score}>
            {item.score}/{item.total}
          </Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f9fafb',
    gap: 12,
  },
  statusText: {
    fontSize: 15,
    fontFamily: FONTS.body,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 15,
    fontFamily: FONTS.body,
    color: '#dc2626',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontFamily: FONTS.body,
  },
  banner: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 10,
    padding: 12,
  },
  bannerText: {
    color: '#dc2626',
    fontSize: 13,
    fontFamily: FONTS.body,
  },
  flatList: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  list: {
    padding: 20,
    gap: 12,
    flexGrow: 1,
    backgroundColor: '#f9fafb',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 15,
    fontFamily: FONTS.body,
    marginTop: 32,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  info: {
    flex: 1,
    paddingRight: 12,
  },
  nick: {
    fontSize: 16,
    fontFamily: FONTS.heading,
    color: '#111827',
  },
  meta: {
    fontSize: 13,
    fontFamily: FONTS.body,
    color: '#6b7280',
    marginTop: 2,
  },
  score: {
    fontSize: 16,
    fontFamily: FONTS.heading,
    color: '#111827',
  },
});
