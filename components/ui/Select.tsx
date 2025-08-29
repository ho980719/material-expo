import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export type Option = { label: string; value: string | number };

type Props = {
  label?: string;
  value?: string | number;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  onChange?: (v: string | number) => void;
  options: Option[];
};

export default function Select({ 
  label, 
  value, 
  placeholder = '선택', 
  searchable = false,
  searchPlaceholder = '검색...',
  onChange, 
  options 
}: Props) {
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const openedAtRef = useRef<number>(0);
  
  const selectedLabel = useMemo(() => options.find((o) => o.value === value)?.label ?? '', [options, value]);
  
  // 검색 필터링된 옵션들
  const filteredOptions = useMemo(() => {
    if (!searchable || !searchQuery.trim()) return options;
    return options.filter(option => 
      option.label.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [options, searchQuery, searchable]);
  
  // 모달이 닫힐 때 검색어 초기화
  const handleClose = () => {
    setOpen(false);
    setSearchQuery('');
  };
  const handleOpen = () => {
    openedAtRef.current = Date.now();
    setOpen(true);
  };
  return (
    <View style={styles.container}>
      {label ? <Text style={[styles.label, { color: palette.icon }]}>{label}</Text> : null}
      <Pressable style={[styles.input, { borderColor: palette.icon, backgroundColor: palette.background }]} onPress={handleOpen}>
        <Text style={[styles.selectText, { color: palette.text }]} numberOfLines={1} ellipsizeMode="tail">
          {selectedLabel || placeholder}
        </Text>
        <Text style={[styles.arrow, { color: palette.icon }]}>▼</Text>
      </Pressable>

      <Modal transparent statusBarTranslucent visible={open} animationType="fade" onRequestClose={handleClose}>
        <Pressable
          style={styles.backdrop}
          onPress={() => {
            // Ignore the press that opened the modal (Android tap-through)
            if (Date.now() - openedAtRef.current < 200) return;
            handleClose();
          }}
        >
          <View style={[styles.sheet, { backgroundColor: palette.background }]}>
            {/* 검색 입력창 (searchable일 때만 표시) */}
            {searchable && (
              <View style={[styles.searchContainer, { borderBottomColor: palette.icon + '22' }]}>
                <TextInput
                  style={[styles.searchInput, { color: palette.text }]}
                  placeholder={searchPlaceholder}
                  placeholderTextColor={palette.icon}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                />
              </View>
            )}
            
            {/* 옵션 리스트 */}
            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => String(item.value)}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.option}
                  onPress={() => {
                    onChange?.(item.value);
                    handleClose();
                  }}
                >
                  <Text style={{ color: palette.text }}>{item.label}</Text>
                </Pressable>
              )}
              ListEmptyComponent={
                searchable && searchQuery.trim() ? (
                  <View style={styles.emptyContainer}>
                    <Text style={[styles.emptyText, { color: palette.icon }]}>
                      검색 결과가 없습니다
                    </Text>
                  </View>
                ) : null
              }
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6, width: '100%' },
  label: { fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  selectText: {
    fontSize: 16,
    flex: 1,
  },
  arrow: {
    fontSize: 12,
    marginLeft: 8,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 24 },
  sheet: { borderRadius: 12, maxHeight: 320, overflow: 'hidden' },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  searchInput: {
    fontSize: 16,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  option: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'transparent' },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
});


