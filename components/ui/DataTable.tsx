import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Surface from './Surface';

export type Column<T> = {
  key: keyof T | string;
  title: string;
  width?: number; // px
  flex?: number;  // when width not given
  align?: 'left' | 'center' | 'right';
  render?: (row: T, index?: number) => React.ReactNode;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  headerRight?: React.ReactNode;
  title?: string;
  onRowPress?: (row: T) => void;
};

export function DataTable<T extends {}>({ columns, rows, title, headerRight, onRowPress }: Props<T>) {
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  
  // 총 flex 값 계산
  const totalFlex = columns.reduce((sum, col) => sum + (col.flex ?? 1), 0);

  return (
    <Surface style={{ padding: 0, overflow: 'hidden' }}>
      <View style={styles.toolbar}>
        <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
        <View style={{ flex: 1, minWidth: 0, marginLeft: 12 }}>
          <View style={{ alignItems: 'flex-end', width: '100%' }}>
            {headerRight}
          </View>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ minWidth: '100%' }}>
          {/* Header */}
          <View style={[styles.header, { borderColor: palette.icon + '33' }]}>
            {columns.map((c, idx) => (
              <View key={String(c.key) + idx} style={[styles.cell, sizing(c, totalFlex)]}>
                <Text style={[styles.headerText, { color: palette.icon }, align(c)]}>{c.title}</Text>
              </View>
            ))}
          </View>
          
          {/* Rows */}
          {rows.map((row, rIndex) => (
            <View
              key={rIndex}
              style={[styles.row, { borderColor: palette.icon + '22' }]}
              onStartShouldSetResponder={() => true}
              onResponderRelease={() => onRowPress?.(row)}
            >
              {columns.map((c, cIndex) => (
                <View key={String(c.key) + cIndex} style={[styles.cell, sizing(c, totalFlex)]}>
                  {c.render ? (
                    <View style={[{ justifyContent: justify(c), alignItems: align(c) === 'center' ? 'center' : 'flex-start' }, styles.cellContent]}>
                      {c.render(row, rIndex)}
                    </View>
                  ) : (
                    <Text style={[styles.text, { color: palette.text }, align(c)]}>{String((row as any)[c.key])}</Text>
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </Surface>
  );
}

function sizing<T>(c: Column<T>, totalFlex: number) {
  if (c.width) return { width: c.width };
  // flex 대신 고정 비율로 계산된 width 사용
  const percentage = ((c.flex ?? 1) / totalFlex) * 100;
  return { width: `${percentage}%` };
}

function align<T>(c: Column<T>) {
  switch (c.align) {
    case 'center':
      return { textAlign: 'center' as const };
    case 'right':
      return { textAlign: 'right' as const };
    default:
      return { textAlign: 'left' as const };
  }
}

function justify<T>(c: Column<T>) {
  switch (c.align) {
    case 'center':
      return 'center' as const;
    case 'right':
      return 'flex-end' as const;
    default:
      return 'flex-start' as const;
  }
}

const styles = StyleSheet.create({
  toolbar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: { fontSize: 18, fontWeight: '700' },
  header: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    cursor: 'pointer',
  },
  cell: { paddingRight: 12 },
  cellContent: { width: '100%', flexDirection: 'row' },
  headerText: { fontSize: 13, fontWeight: '700' },
  text: { fontSize: 15 },
});

export default DataTable;


