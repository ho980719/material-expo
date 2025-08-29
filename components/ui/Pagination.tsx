import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
};

export default function Pagination({ page, pageSize, total, onChange }: Props) {
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  const windowSize = 5;
  const half = Math.floor(windowSize / 2);
  let start = Math.max(1, page - half);
  let end = Math.min(totalPages, start + windowSize - 1);
  if (end - start + 1 < windowSize) start = Math.max(1, end - windowSize + 1);

  const pages: number[] = [];
  for (let p = start; p <= end; p++) pages.push(p);

  return (
    <View style={styles.container}>
      <View style={styles.inner}>
        <Pressable disabled={!hasPrev} onPress={() => onChange(1)} style={[styles.ctrl, !hasPrev && styles.disabled]}>
          <Text style={{ color: palette.icon }}>{'≪'}</Text>
        </Pressable>
        <Pressable disabled={!hasPrev} onPress={() => onChange(page - 1)} style={[styles.ctrl, !hasPrev && styles.disabled]}>
          <Text style={{ color: palette.icon }}>{'‹'}</Text>
        </Pressable>
        {pages.map((p) => (
          <Pressable
            key={p}
            onPress={() => onChange(p)}
            style={[
              styles.page,
              { borderColor: palette.icon + '44' },
              p === page && [styles.active, { backgroundColor: palette.tint, borderColor: 'transparent' }],
            ]}
          >
            <Text style={[styles.pageText, { color: p === page ? Colors[scheme ?? 'light'].background : palette.text }]}>{p}</Text>
          </Pressable>
        ))}
        <Pressable disabled={!hasNext} onPress={() => onChange(page + 1)} style={[styles.ctrl, !hasNext && styles.disabled]}>
          <Text style={{ color: palette.icon }}>{'›'}</Text>
        </Pressable>
        <Pressable disabled={!hasNext} onPress={() => onChange(totalPages)} style={[styles.ctrl, !hasNext && styles.disabled]}>
          <Text style={{ color: palette.icon }}>{'≫'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 12, alignItems: 'center' },
  inner: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  ctrl: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  page: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  pageText: { fontWeight: '700' },
  active: { },
  disabled: { opacity: 0.4 },
});


