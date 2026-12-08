import { useState, useCallback } from 'react';
import { View, Text, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getSavedResults, type Result } from '../storage/resultsStorage';
import { FONTS } from '../constants/fonts';

export default function ResultsScreen() {
  const [results, setResults] = useState<Result[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      getSavedResults().then((stored) => {
        if (isActive) {
          setResults(stored);
        }
      });

      return () => {
        isActive = false;
      };
    }, [])
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const stored = await getSavedResults();
      setResults(stored);
    } finally {
      setRefreshing(false);
    }
  }, []);

  return (
    <FlatList<Result>
      data={results}
      keyExtractor={(item) => item.id}
      style={styles.flatList}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={['#2563eb']}
          tintColor="#2563eb"
        />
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
    color: '#2563eb',
  },
});
