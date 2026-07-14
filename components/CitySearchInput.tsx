import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import Colors from '@/constants/Colors';
import { searchCities } from '@/lib/nominatim';
import type { NominatimResult } from '@/lib/types';

type Props = {
  onSelect: (result: NominatimResult) => void;
  placeholder?: string;
};

export function CitySearchInput({ onSelect, placeholder = 'Rechercher une ville...' }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchCities(query);
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        placeholder={placeholder}
        placeholderTextColor={Colors.light.textSecondary}
        autoCapitalize="words"
        autoCorrect={false}
      />
      {loading && <ActivityIndicator style={styles.loader} color={Colors.light.tint} />}
      <FlatList
        data={results}
        keyExtractor={(item) => `${item.osm_type}:${item.osm_id}`}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable style={styles.resultItem} onPress={() => onSelect(item)}>
            <Text style={styles.resultName}>{item.display_name.split(',')[0]}</Text>
            <Text style={styles.resultDetail} numberOfLines={1}>
              {item.display_name}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  input: {
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.light.text,
    marginBottom: 8,
  },
  loader: {
    marginVertical: 8,
  },
  resultItem: {
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
  },
  resultDetail: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
});
