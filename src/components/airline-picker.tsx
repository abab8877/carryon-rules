import { useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Airline } from '@/lib/types';
import { colors } from '@/theme';

const quickChoiceCodes = ['KE', '7C', 'LJ', 'TW'];

export function AirlinePicker({
  airlines,
  selected,
  onSelect,
  label = '이용 항공사',
}: {
  airlines: Airline[];
  selected: Airline | null;
  onSelect: (airline: Airline | null) => void;
  label?: string;
}) {
  const [searchText, setSearchText] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const visibleSearchText = searchText ?? (selected ? `${selected.name_ko} · ${selected.code}` : '');
  const normalizedQuery = visibleSearchText.trim().toLocaleLowerCase('ko-KR');
  const quickChoices = quickChoiceCodes
    .map((code) => airlines.find((airline) => airline.code === code))
    .filter((airline): airline is Airline => Boolean(airline));
  const matches = useMemo(() => {
    if (!normalizedQuery) return showAll ? airlines : [];
    return airlines.filter((airline) =>
      [airline.name_ko, airline.name_en, airline.code]
        .some((value) => value.toLocaleLowerCase('ko-KR').includes(normalizedQuery)),
    );
  }, [airlines, normalizedQuery, showAll]);
  const showMatches = !selected && (Boolean(normalizedQuery) || showAll);

  const choose = (airline: Airline) => {
    setSearchText(`${airline.name_ko} · ${airline.code}`);
    setShowAll(false);
    Keyboard.dismiss();
    onSelect(airline);
  };

  return (
    <View style={styles.selector}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={`${label} 이름 또는 코드`}
        value={visibleSearchText}
        onChangeText={(value) => {
          setSearchText(value);
          setShowAll(false);
          onSelect(null);
        }}
        placeholder="항공사 이름 또는 코드 입력"
        placeholderTextColor={colors.mutedHint}
        autoCorrect={false}
        returnKeyType="search"
        style={styles.input}
      />

      <View style={styles.quickRow}>
        {quickChoices.map((airline) => (
          <Pressable
            key={airline.code}
            accessibilityRole="button"
            accessibilityState={{ selected: selected?.id === airline.id }}
            onPress={() => choose(airline)}
            style={({ pressed }) => [
              styles.quickChoice,
              selected?.id === airline.id && styles.quickChoiceSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.quickChoiceText, selected?.id === airline.id && styles.quickChoiceTextSelected]}>
              {airline.name_ko}
            </Text>
          </Pressable>
        ))}
      </View>

      {showMatches ? (
        <View style={styles.matches}>
          {matches.length ? matches.slice(0, 8).map((airline) => (
            <Pressable
              key={airline.id}
              accessibilityRole="button"
              onPressIn={() => choose(airline)}
              style={({ pressed }) => [styles.match, pressed && styles.matchPressed]}
            >
              <Text style={styles.matchName}>{airline.name_ko}</Text>
              <Text style={styles.matchCode}>{airline.code}</Text>
            </Pressable>
          )) : (
            <Text style={styles.unsupported}>
              등록된 항공사가 아닙니다. 이 앱에 규정 자료가 없어 판정할 수 있으니 항공사 이름을 확인하거나 공식 안내를 이용해 주세요.
            </Text>
          )}
        </View>
      ) : null}

      {!normalizedQuery ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showAll }}
          onPress={() => setShowAll((value) => !value)}
          style={({ pressed }) => [styles.allButton, pressed && styles.pressed]}
        >
          <Text style={styles.allButtonText}>{showAll ? '목록 접기' : '전체 항공사 보기'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  selector: {
    padding: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 17,
    gap: 10,
  },
  label: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  input: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.white,
    color: colors.ink,
    fontSize: 14,
  },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  quickChoice: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  quickChoiceSelected: { borderColor: colors.teal, backgroundColor: colors.tealSoft },
  quickChoiceText: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  quickChoiceTextSelected: { color: colors.tealDark, fontWeight: '800' },
  matches: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, overflow: 'hidden' },
  match: {
    minHeight: 44,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  matchPressed: { backgroundColor: colors.surfaceSoft },
  matchName: { color: colors.ink, fontSize: 13, fontWeight: '600' },
  matchCode: { color: colors.muted, fontSize: 11 },
  unsupported: { padding: 12, color: colors.amber, fontSize: 12, lineHeight: 18 },
  allButton: { alignSelf: 'flex-start', minHeight: 28, justifyContent: 'center', paddingRight: 8 },
  allButtonText: { color: colors.teal, fontSize: 12, fontWeight: '700' },
  pressed: { opacity: 0.75 },
});
